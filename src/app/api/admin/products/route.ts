import { NextResponse } from "next/server";
import { z } from "zod";
import { requireOwnerApi } from "@/lib/admin-guard";
import {
  deleteProductImagesDir,
  processAndSaveProductImages,
} from "@/lib/media";
import {
  createProduct,
  generateUniqueSlug,
  getAdminProductsForApi,
} from "@/lib/products";

const createMetaSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Product name must be at least 2 characters")
      .max(120),
    description: z
      .string()
      .trim()
      .min(5, "Description must be at least 5 characters")
      .max(2500),
    price: z.coerce
      .number()
      .finite()
      .min(0, "Price cannot be negative")
      .max(10000000),
    category: z.string().trim().min(2, "Category is required").max(60),
    inStock: z.boolean(),
    isPublished: z.boolean(),
  })
  .refine((data) => !data.isPublished || data.price > 0, {
    message: "Published products must have a price greater than ₹0",
    path: ["price"],
  });

export async function GET() {
  const auth = await requireOwnerApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const products = await getAdminProductsForApi(auth.supabase);
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const auth = await requireOwnerApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const formData = await request.formData();

    const rawMeta = {
      name: String(formData.get("name") ?? ""),
      description: String(formData.get("description") ?? ""),
      price: String(formData.get("price") ?? ""),
      category: String(formData.get("category") ?? ""),
      inStock: formData.get("inStock") === "true",
      isPublished: formData.get("isPublished") !== "false",
    };

    const parsedMeta = createMetaSchema.safeParse(rawMeta);
    if (!parsedMeta.success) {
      return NextResponse.json(
        {
          error: parsedMeta.error.issues[0]?.message ?? "Invalid product data",
          issues: parsedMeta.error.issues,
        },
        { status: 400 }
      );
    }

    const uploadedFiles = formData
      .getAll("images")
      .filter((item): item is File => item instanceof File && item.size > 0);

    if (uploadedFiles.length === 0) {
      return NextResponse.json(
        { error: "Please upload at least one product image." },
        { status: 400 }
      );
    }

    const slug = await generateUniqueSlug(
      parsedMeta.data.name,
      undefined,
      auth.supabase
    );

    try {
      const savedImageUrls = await processAndSaveProductImages(
        slug,
        uploadedFiles,
        auth.supabase
      );
      const product = await createProduct(
        {
          ...parsedMeta.data,
          slug,
          images: savedImageUrls,
        },
        auth.supabase
      );
      return NextResponse.json({ product }, { status: 201 });
    } catch (error) {
      await deleteProductImagesDir(slug, auth.supabase).catch(() => undefined);
      throw error;
    }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to create product";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
