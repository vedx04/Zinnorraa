import { ApiError } from "@/lib/api";
import {
  MAX_PRODUCT_IMAGES,
  productFormSchema,
  type ProductFields,
} from "@/lib/schemas";

export interface ProductSubmission {
  fields: ProductFields;
  /** Final image order: existing URLs, or "new:<index into files>". */
  order: string[];
  files: File[];
}

export async function readProductForm(
  request: Request,
  existingImages: string[] = []
): Promise<ProductSubmission> {
  const formData = await request.formData();
  const parsed = productFormSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    price: formData.get("price"),
    category: formData.get("category"),
    inStock: formData.get("inStock") === "true",
    isPublished: formData.get("isPublished") === "true",
  });
  if (!parsed.success) {
    throw new ApiError(parsed.error.issues[0].message);
  }

  const files = formData
    .getAll("images")
    .filter((item): item is File => item instanceof File && item.size > 0);
  const order = formData
    .getAll("order")
    .map(String)
    .filter((token) => {
      const match = /^new:(\d+)$/.exec(token);
      return match
        ? Number(match[1]) < files.length
        : existingImages.includes(token);
    });

  if (order.length === 0) {
    throw new ApiError("Please keep or upload at least one product image.");
  }
  if (order.length > MAX_PRODUCT_IMAGES) {
    throw new ApiError(
      `A product can have at most ${MAX_PRODUCT_IMAGES} images.`
    );
  }

  return { fields: parsed.data, order, files };
}

export function orderImages(order: string[], uploaded: string[]): string[] {
  return order.map((token) =>
    token.startsWith("new:") ? uploaded[Number(token.slice(4))] : token
  );
}
