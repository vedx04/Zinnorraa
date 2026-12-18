import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import type { SupabaseClient } from "@supabase/supabase-js";
import sharp from "sharp";

export const PRODUCT_IMAGES_BUCKET = "product-images";

const MAX_FILES_PER_UPLOAD = 10;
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

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const STORAGE_URL_MARKER = `/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/`;

export function sanitizeSlugBase(input: string): string {
  const normalized = input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);

  return normalized || "jewellery-piece";
}

export function assertValidSlug(slug: string): string {
  if (!SLUG_REGEX.test(slug)) {
    throw new Error("Invalid product slug");
  }
  return slug;
}

function sanitizeFileBaseName(originalName: string): string {
  const baseName = path.basename(originalName, path.extname(originalName));
  const cleaned = baseName
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return cleaned || "image";
}

export async function processImageBufferToWebp(
  inputBuffer: Buffer,
  fileLabel = "image"
): Promise<Buffer> {
  const pipeline = sharp(inputBuffer, { failOn: "error" });
  const metadata = await pipeline.metadata();

  if (!metadata.format || !ALLOWED_FORMATS.has(metadata.format)) {
    throw new Error(
      `File "${fileLabel}" is not a supported image format (JPEG, PNG, WebP, AVIF, GIF, TIFF).`
    );
  }

  return pipeline
    .rotate()
    .resize({
      width: 1600,
      withoutEnlargement: true,
    })
    .webp({ quality: 84 })
    .toBuffer();
}

export async function processAndSaveProductImages(
  slug: string,
  files: File[],
  supabase: SupabaseClient
): Promise<string[]> {
  const validSlug = assertValidSlug(slug);

  if (files.length === 0) {
    throw new Error("Please select at least one image to upload.");
  }
  if (files.length > MAX_FILES_PER_UPLOAD) {
    throw new Error(
      `You can upload up to ${MAX_FILES_PER_UPLOAD} images at once.`
    );
  }

  const uploadedUrls: string[] = [];

  for (const file of files) {
    if (file.size === 0) {
      throw new Error(`Uploaded file "${file.name}" is empty.`);
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new Error(
        `File "${file.name}" exceeds the 15 MB per-image size limit.`
      );
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());
    const webpBuffer = await processImageBufferToWebp(inputBuffer, file.name);

    const safeBase = sanitizeFileBaseName(file.name);
    const uniqueSuffix = crypto.randomBytes(3).toString("hex");
    const objectPath = `${validSlug}/${safeBase}-${uniqueSuffix}.webp`;

    const { error } = await supabase.storage
      .from(PRODUCT_IMAGES_BUCKET)
      .upload(objectPath, webpBuffer, {
        contentType: "image/webp",
        cacheControl: "31536000",
        upsert: false,
      });

    if (error) {
      throw new Error(
        `Failed to upload "${file.name}" to Supabase Storage: ${error.message}`
      );
    }

    const { data } = supabase.storage
      .from(PRODUCT_IMAGES_BUCKET)
      .getPublicUrl(objectPath);

    uploadedUrls.push(data.publicUrl);
  }

  return uploadedUrls;
}

export async function uploadLocalImageToStorage(params: {
  slug: string;
  filePath: string;
  objectFileName?: string;
  supabase: SupabaseClient;
}): Promise<string> {
  const validSlug = assertValidSlug(params.slug);
  const inputBuffer = await fs.readFile(params.filePath);
  const webpBuffer = await processImageBufferToWebp(
    inputBuffer,
    path.basename(params.filePath)
  );

  const safeBase = sanitizeFileBaseName(
    params.objectFileName ?? path.basename(params.filePath)
  );
  const objectPath = `${validSlug}/${safeBase}.webp`;

  const { error } = await params.supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .upload(objectPath, webpBuffer, {
      contentType: "image/webp",
      cacheControl: "31536000",
      upsert: true,
    });

  if (error) {
    throw new Error(
      `Failed to upload "${params.filePath}" to Supabase Storage: ${error.message}`
    );
  }

  const { data } = params.supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .getPublicUrl(objectPath);

  return data.publicUrl;
}

function extractStorageObjectPath(imageUrl: string): string | null {
  const idx = imageUrl.indexOf(STORAGE_URL_MARKER);
  if (idx === -1) {
    return null;
  }
  const rawPath = imageUrl.slice(idx + STORAGE_URL_MARKER.length).split("?")[0];
  const decoded = decodeURIComponent(rawPath);
  if (
    !decoded ||
    decoded.includes("..") ||
    !/^[a-z0-9-]+\/[a-zA-Z0-9._-]+\.webp$/.test(decoded)
  ) {
    return null;
  }
  return decoded;
}

export async function deleteProductImageFile(
  imageUrlPath: string,
  supabase?: SupabaseClient
): Promise<void> {
  if (!supabase) {
    return;
  }
  const objectPath = extractStorageObjectPath(imageUrlPath);
  if (!objectPath) {
    return;
  }
  await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove([objectPath]);
}

export async function deleteProductImagesDir(
  slug: string,
  supabase?: SupabaseClient
): Promise<void> {
  if (!supabase) {
    return;
  }
  const validSlug = assertValidSlug(slug);
  const { data: listed, error: listError } = await supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .list(validSlug, { limit: 100 });

  if (listError || !listed || listed.length === 0) {
    return;
  }

  const paths = listed
    .filter((entry) => entry.name && entry.name !== ".emptyFolderPlaceholder")
    .map((entry) => `${validSlug}/${entry.name}`);

  if (paths.length > 0) {
    await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove(paths);
  }
}
