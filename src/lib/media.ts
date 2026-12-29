import crypto from "node:crypto";
import path from "node:path";
import type { SupabaseClient } from "@supabase/supabase-js";
import sharp from "sharp";

const BUCKET = "product-images";
const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024;
const ALLOWED_FORMATS = new Set([
  "jpeg",
  "png",
  "webp",
  "avif",
  "gif",
  "tiff",
  "heif",
]);
const STORAGE_URL_MARKER = `/storage/v1/object/public/${BUCKET}/`;

export function slugify(input: string, maxLength = 70): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength)
    .replace(/-+$/, "");
}

async function toWebp(file: File): Promise<Buffer> {
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error(`File "${file.name}" exceeds the 15 MB size limit.`);
  }

  const pipeline = sharp(Buffer.from(await file.arrayBuffer()), {
    failOn: "error",
  });
  const { format } = await pipeline.metadata();
  if (!format || !ALLOWED_FORMATS.has(format)) {
    throw new Error(`File "${file.name}" is not a supported image format.`);
  }

  return pipeline
    .rotate()
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 84 })
    .toBuffer();
}

/** Uploads files in order and returns their public URLs. Cleans up on failure. */
export async function uploadProductImages(
  slug: string,
  files: File[],
  supabase: SupabaseClient
): Promise<string[]> {
  const bucket = supabase.storage.from(BUCKET);
  const urls: string[] = [];

  try {
    for (const file of files) {
      const webp = await toWebp(file);
      const baseName =
        slugify(path.basename(file.name, path.extname(file.name)), 40) ||
        "image";
      const objectPath = `${slug}/${baseName}-${crypto.randomBytes(3).toString("hex")}.webp`;

      const { error } = await bucket.upload(objectPath, webp, {
        contentType: "image/webp",
        cacheControl: "31536000",
      });
      if (error) {
        throw new Error(`Failed to upload "${file.name}": ${error.message}`);
      }
      urls.push(bucket.getPublicUrl(objectPath).data.publicUrl);
    }
  } catch (error) {
    await removeProductImages(urls, supabase);
    throw error;
  }

  return urls;
}

/** Best effort: a leftover file must never block a product change. */
export async function removeProductImages(
  urls: string[],
  supabase: SupabaseClient
): Promise<void> {
  const paths = urls.flatMap((url) => {
    const index = url.indexOf(STORAGE_URL_MARKER);
    return index === -1
      ? []
      : [
          decodeURIComponent(
            url.slice(index + STORAGE_URL_MARKER.length).split("?")[0]
          ),
        ];
  });

  if (paths.length > 0) {
    await supabase.storage
      .from(BUCKET)
      .remove(paths)
      .catch(() => undefined);
  }
}
