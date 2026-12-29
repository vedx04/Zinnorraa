import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { sanitizeSlugBase, uploadLocalImageToStorage } from "../src/lib/media";
import { PRODUCT_CATEGORIES } from "../src/lib/schemas";

function loadEnvFile(filePath: string) {
  if (!fs.existsSync(filePath)) {
    return;
  }
  const content = fs.readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) {
      continue;
    }
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) {
      continue;
    }
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

function parseCsv(content: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < content.length; i++) {
    const ch = content[i];
    const next = content[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      i += 1;
    } else if (ch === "\n" || ch === "\r") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows.filter((r) => r.some((c) => c.trim().length > 0));
}

const IMAGE_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
  ".gif",
  ".tiff",
  ".heic",
]);

const categoryLookup = new Map(
  PRODUCT_CATEGORIES.map((c) => [c.toLowerCase(), c])
);

const csvRowSchema = z.object({
  folder_prefix: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9_-]+$/, "Invalid folder_prefix"),
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  description: z
    .string()
    .trim()
    .min(5, "Description must be at least 5 characters")
    .max(2500),
  price: z.coerce
    .number()
    .finite()
    .min(0, "Price must be >= 0 (use 0 for missing price drafts)")
    .max(10000000),
  category: z
    .string()
    .trim()
    .transform((val, ctx) => {
      const matched = categoryLookup.get(val.toLowerCase());
      if (!matched) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Category must be one of: ${PRODUCT_CATEGORIES.join(", ")}`,
        });
        return z.NEVER;
      }
      return matched;
    }),
  in_stock: z
    .string()
    .trim()
    .toLowerCase()
    .transform((val, ctx) => {
      if (val === "true" || val === "1" || val === "yes") return true;
      if (val === "false" || val === "0" || val === "no") return false;
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "in_stock must be true or false",
      });
      return z.NEVER;
    }),
  source_post_url: z
    .string()
    .trim()
    .url("source_post_url must be a valid URL"),
});

async function main() {
  const rootDir = process.cwd();
  loadEnvFile(path.resolve(rootDir, ".env.local"));
  loadEnvFile(path.resolve(rootDir, ".env"));

  const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
  const serviceKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ""
  ).trim();

  if (!supabaseUrl || !serviceKey) {
    console.error(
      "ERROR: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY) must be set in .env.local."
    );
    process.exit(1);
  }

  const csvPath = path.resolve(rootDir, "import", "products.csv");
  const imagesDir = path.resolve(rootDir, "import", "images");

  if (!fs.existsSync(csvPath)) {
    console.error(`ERROR: CSV file not found at ${csvPath}`);
    process.exit(1);
  }

  const rawCsv = fs.readFileSync(csvPath, "utf8");
  const parsedRows = parseCsv(rawCsv);
  if (parsedRows.length <= 1) {
    console.error(
      "No product rows found in import/products.csv. Populate rows first (see import/INSTRUCTIONS.md)."
    );
    process.exit(1);
  }

  const headers = parsedRows[0].map((h) => h.trim());
  const expectedHeaders = [
    "folder_prefix",
    "name",
    "description",
    "price",
    "category",
    "in_stock",
    "source_post_url",
  ];
  for (const col of expectedHeaders) {
    if (!headers.includes(col)) {
      console.error(`ERROR: Missing CSV column "${col}"`);
      process.exit(1);
    }
  }

  const allFilesInImages = fs.existsSync(imagesDir)
    ? fs.readdirSync(imagesDir)
    : [];

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const usedSlugs = new Set<string>();
  let importedCount = 0;
  let draftCount = 0;
  let badRowCount = 0;

  for (let i = 1; i < parsedRows.length; i++) {
    const rowValues = parsedRows[i];
    const rowObject: Record<string, string> = {};
    headers.forEach((header, idx) => {
      rowObject[header] = rowValues[idx] ?? "";
    });

    const validation = csvRowSchema.safeParse(rowObject);
    if (!validation.success) {
      badRowCount += 1;
      console.error(
        `Row ${i + 1} INVALID:`,
        validation.error.issues.map((e) => `${e.path.join(".")}: ${e.message}`).join("; ")
      );
      continue;
    }

    const row = validation.data;
    const prefixLower = `${row.folder_prefix.toLowerCase()}-`;
    const matchingImages = allFilesInImages
      .filter((fileName) => {
        const lower = fileName.toLowerCase();
        const ext = path.extname(lower);
        return lower.startsWith(prefixLower) && IMAGE_EXTENSIONS.has(ext);
      })
      .sort((a, b) => a.localeCompare(b));

    if (matchingImages.length === 0) {
      badRowCount += 1;
      console.error(
        `Row ${i + 1} ("${row.name}") INVALID: No image files found in import/images/ starting with "${row.folder_prefix}-"`
      );
      continue;
    }

    const baseSlug = sanitizeSlugBase(row.name);
    let slug = baseSlug;
    let suffix = 2;
    while (usedSlugs.has(slug)) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }
    usedSlugs.add(slug);

    const uploadedUrls: string[] = [];
    for (const fileName of matchingImages) {
      const fullPath = path.resolve(imagesDir, fileName);
      const url = await uploadLocalImageToStorage({
        slug,
        filePath: fullPath,
        objectFileName: path.basename(fileName, path.extname(fileName)),
        supabase,
      });
      uploadedUrls.push(url);
    }

    const isPublished = row.price > 0;
    const roundedPrice = Math.round(row.price * 100) / 100;

    const { error: upsertError } = await supabase
      .from("products")
      .upsert(
        {
          name: row.name,
          slug,
          description: row.description,
          price: roundedPrice,
          images: uploadedUrls,
          category: row.category,
          in_stock: row.in_stock,
          is_published: isPublished,
        },
        { onConflict: "slug" }
      );

    if (upsertError) {
      badRowCount += 1;
      console.error(
        `Row ${i + 1} ("${row.name}") DB ERROR: ${upsertError.message}`
      );
      continue;
    }

    importedCount += 1;
    if (!isPublished) {
      draftCount += 1;
    }
    console.log(
      `Imported [${isPublished ? "PUBLISHED" : "DRAFT"}] "${row.name}" -> slug=${slug}, price=₹${roundedPrice}, images=${uploadedUrls.length}`
    );
  }

  console.log("\n--- Import Summary ---");
  console.log(`Imported/Updated: ${importedCount}`);
  console.log(`Drafts (missing price / unpublished): ${draftCount}`);
  console.log(`Failed/Invalid rows: ${badRowCount}`);

  if (badRowCount > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Import failed:", err);
  process.exit(1);
});
