import { NextResponse } from "next/server";
import { ApiError, ownerRoute } from "@/lib/api";
import { removeProductImages, uploadProductImages } from "@/lib/media";
import { orderImages, readProductForm } from "@/lib/product-form";
import {
  deleteProduct,
  getProductById,
  updateProduct,
} from "@/lib/products";
import { productToggleSchema } from "@/lib/schemas";

export const PATCH = ownerRoute<{ id: string }>(
  async ({ request, params: { id }, supabase }) => {
    const existing = await getProductById(id, supabase);
    if (!existing) {
      throw new ApiError("Product not found", 404);
    }

    // JSON bodies are the quick publish / stock toggles.
    if (request.headers.get("content-type")?.includes("application/json")) {
      const parsed = productToggleSchema.safeParse(await request.json());
      if (!parsed.success) {
        throw new ApiError("Invalid update");
      }
      if (parsed.data.isPublished && existing.price <= 0) {
        throw new ApiError("Set a price above ₹0 before publishing");
      }
      const product = await updateProduct(id, parsed.data, supabase);
      return NextResponse.json({ product });
    }

    const { fields, order, files } = await readProductForm(
      request,
      existing.images
    );
    const uploaded = await uploadProductImages(existing.slug, files, supabase);
    const images = orderImages(order, uploaded);

    try {
      const product = await updateProduct(
        id,
        { ...fields, images },
        supabase
      );
      await removeProductImages(
        existing.images.filter((url) => !images.includes(url)),
        supabase
      );
      return NextResponse.json({ product });
    } catch (error) {
      await removeProductImages(uploaded, supabase);
      throw error;
    }
  }
);

export const DELETE = ownerRoute<{ id: string }>(
  async ({ params: { id }, supabase }) => {
    await deleteProduct(id, supabase);
    return NextResponse.json({ deleted: true });
  }
);
