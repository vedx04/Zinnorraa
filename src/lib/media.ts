import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const PRODUCTS_PUBLIC_ROOT = path.resolve(process.cwd(), "public", "products");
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
const IMAGE_URL_REGEX =
  /^\/products\/([a-z0-9]+(?:-[a-z0-9]+)*)\/([a-zA-Z0-9._-]+\.webp)$/;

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

function resolveSlugDirectory(slug: string): string {
  const validSlug = assertValidSlug(slug);
  const resolved = path.resolve(PRODUCTS_PUBLIC_ROOT, validSlug);
  if (!resolved.startsWith(PRODUCTS_PUBLIC_ROOT + path.sep)) {
    throw new Error("Resolved image directory escaped public/products");
  }
  return resolved;
}

function resolveExistingImageFile(imageUrlPath: string): string {
  const match = IMAGE_URL_REGEX.exec(imageUrlPath);
  if (!match) {
    throw new Error("Invalid product image path");
  }
  const [, slug, fileName] = match;
  const slugDir = resolveSlugDirectory(slug);
  const resolvedFile = path.resolve(slugDir, fileName);
  if (!resolvedFile.startsWith(slugDir + path.sep)) {
    throw new Error("Resolved image file escaped product directory");
  }
  return resolvedFile;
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

export async function processAndSaveProductImages(
  slug: string,
  files: File[]
): Promise<string[]> {
  if (files.length === 0) {
    throw new Error("Please select at least one image to upload.");
  }
  if (files.length > MAX_FILES_PER_UPLOAD) {
    throw new Error(
      `You can upload up to ${MAX_FILES_PER_UPLOAD} images at once.`
    );
  }

  const targetDir = resolveSlugDirectory(slug);
  await fs.mkdir(targetDir, { recursive: true });

  const savedPaths: string[] = [];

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
    const pipeline = sharp(inputBuffer, { failOn: "error" });
    const metadata = await pipeline.metadata();

    if (!metadata.format || !ALLOWED_FORMATS.has(metadata.format)) {
      throw new Error(
        `File "${file.name}" is not a supported image format (JPEG, PNG, WebP, AVIF, GIF, TIFF).`
      );
    }

    const safeBase = sanitizeFileBaseName(file.name);
    const uniqueSuffix = crypto.randomBytes(3).toString("hex");
    const outputFileName = `${safeBase}-${uniqueSuffix}.webp`;
    const outputPath = path.resolve(targetDir, outputFileName);

    if (!outputPath.startsWith(targetDir + path.sep)) {
      throw new Error("Invalid output file path");
    }

    await pipeline
      .rotate()
      .resize({
        width: 1600,
        withoutEnlargement: true,
      })
      .webp({ quality: 84 })
      .toFile(outputPath);

    savedPaths.push(`/products/${slug}/${outputFileName}`);
  }

  return savedPaths;
}

export async function deleteProductImageFile(
  imageUrlPath: string
): Promise<void> {
  try {
    const filePath = resolveExistingImageFile(imageUrlPath);
    await fs.rm(filePath, { force: true, maxRetries: 5, retryDelay: 100 });
  } catch (error) {
    const code = (error as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT" || code === "EBUSY" || code === "EPERM") {
      return;
    }
    throw error;
  }
}

export async function deleteProductImagesDir(slug: string): Promise<void> {
  const dirPath = resolveSlugDirectory(slug);
  try {
    await fs.rm(dirPath, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 100,
    });
  } catch (error) {
    const code = (error as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT" || code === "EBUSY" || code === "EPERM") {
      return;
    }
    throw error;
  }
}
