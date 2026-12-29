import { NextResponse } from "next/server";
import { z } from "zod";
import { requireOwnerApi } from "@/lib/admin-guard";
import {
  deleteProductImageFile,
  processAndSaveProductImages,
} from "@/lib/media";
import {
  deleteProduct,
  getProductById,
  updateProduct,
} from "@/lib/products";
import {
  productImagePathSchema,
  updateProductInputSchema,
} from "@/lib/schemas";

const editMetaSchema = z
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
    existingImages: z.array(productImagePathSchema),
  })
  .refine((data) => !data.isPublished || data.price > 0, {
    message: "Published products must have a price greater than ₹0",
    path: ["price"],
  });

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireOwnerApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const { id } = await context.params;
  const product = await getProductById(id, auth.supabase);
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  return NextResponse.json({ product });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireOwnerApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const { id } = await context.params;
  const existing = await getProductById(id, auth.supabase);
  if (!existing) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  try {
    const contentType = request.headers.get("content-type") ?? "";

    if (contentType.includes("application/json")) {
      const body = (await request.json()) as unknown;
      const parsed = updateProductInputSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          {
            error: parsed.error.issues[0]?.message ?? "Invalid update payload",
            issues: parsed.error.issues,
          },
          { status: 400 }
        );
      }

      const updated = await updateProduct(id, parsed.data, auth.supabase);
      return NextResponse.json({ product: updated });
    }

    const formData = await request.formData();
    const existingImagesRaw = formData.getAll("existingImages").map(String);

    const parsedMeta = editMetaSchema.safeParse({
      name: String(formData.get("name") ?? ""),
      description: String(formData.get("description") ?? ""),
      price: String(formData.get("price") ?? ""),
      category: String(formData.get("category") ?? ""),
      inStock: formData.get("inStock") === "true",
      isPublished: formData.get("isPublished") !== "false",
      existingImages: existingImagesRaw,
    });

    if (!parsedMeta.success) {
      return NextResponse.json(
        {
          error:
            parsedMeta.error.issues[0]?.message ?? "Invalid product details",
          issues: parsedMeta.error.issues,
        },
        { status: 400 }
      );
    }

    const allowedExistingSet = new Set(existing.images);
    const keptExisting = parsedMeta.data.existingImages.filter((img) =>
      allowedExistingSet.has(img)
    );

    const uploadedFiles = formData
      .getAll("images")
      .filter((item): item is File => item instanceof File && item.size > 0);

    let newImages: string[] = [];
    if (uploadedFiles.length > 0) {
      if (keptExisting.length + uploadedFiles.length > 10) {
        return NextResponse.json(
          { error: "A product can have at most 10 images." },
          { status: 400 }
        );
      }
      newImages = await processAndSaveProductImages(
        existing.slug,
        uploadedFiles,
        auth.supabase
      );
    }

    const finalImages = [...keptExisting, ...newImages];
    if (finalImages.length === 0) {
      return NextResponse.json(
        { error: "Please keep or upload at least one product image." },
        { status: 400 }
      );
    }

    const updated = await updateProduct(
      id,
      {
        name: parsedMeta.data.name,
        description: parsedMeta.data.description,
        price: parsedMeta.data.price,
        category: parsedMeta.data.category,
        inStock: parsedMeta.data.inStock,
        isPublished: parsedMeta.data.isPublished,
        images: finalImages,
      },
      auth.supabase
    );

    const keptSet = new Set(keptExisting);
    const removedImages = existing.images.filter((img) => !keptSet.has(img));
    await Promise.all(
      removedImages.map((img) =>
        deleteProductImageFile(img, auth.supabase).catch(() => undefined)
      )
    );

    return NextResponse.json({ product: updated });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to update product";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireOwnerApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const { id } = await context.params;
  const removed = await deleteProduct(id, auth.supabase);
  if (!removed) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  return NextResponse.json({ deleted: true, id: removed.id });
}
