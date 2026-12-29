import { NextResponse } from "next/server";
import { ownerRoute } from "@/lib/api";
import { removeProductImages, uploadProductImages } from "@/lib/media";
import { orderImages, readProductForm } from "@/lib/product-form";
import { createProduct, generateUniqueSlug } from "@/lib/products";

export const POST = ownerRoute(async ({ request, supabase }) => {
  const { fields, order, files } = await readProductForm(request);
  const slug = await generateUniqueSlug(fields.name, supabase);
  const uploaded = await uploadProductImages(slug, files, supabase);

  try {
    const product = await createProduct(
      { ...fields, slug, images: orderImages(order, uploaded) },
      supabase
    );
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    await removeProductImages(uploaded, supabase);
    throw error;
  }
});
