import { NextResponse } from "next/server";
import Papa from "papaparse";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import { getSessionAdmin } from "@/lib/auth";
import { slugify } from "@/lib/utils";

/**
 * POST /api/products/bulk
 * Body: { csv: "<raw csv text>" }
 * Upserts by slug (falls back to a slug generated from the title).
 */
export async function POST(req) {
  const admin = await getSessionAdmin();
  if (!admin)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { csv } = await req.json();
    if (!csv || !String(csv).trim()) {
      return NextResponse.json({ error: "CSV is empty." }, { status: 400 });
    }

    const parsed = Papa.parse(String(csv).trim(), {
      header: true,
      skipEmptyLines: "greedy",
      transformHeader: (h) => h.trim().toLowerCase().replace(/\s+/g, "_"),
    });

    const rows = parsed.data || [];
    if (!rows.length) {
      return NextResponse.json(
        { error: "No data rows found in the CSV." },
        { status: 400 }
      );
    }

    await connectDB();

    let created = 0;
    let updated = 0;
    const errors = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const lineNo = i + 2; // +1 header, +1 for 1-indexing

      try {
        const title = pick(row, "title", "name", "product_name");
        const price = Number(pick(row, "price", "selling_price", "mrp"));
        const category = String(
          pick(row, "category", "type") || ""
        ).toLowerCase().trim();

        if (!title) {
          errors.push({ line: lineNo, message: "Missing title." });
          continue;
        }
        if (!price || Number.isNaN(price)) {
          errors.push({ line: lineNo, message: `Invalid price for "${title}".` });
          continue;
        }
        if (!category) {
          errors.push({ line: lineNo, message: `Missing category for "${title}".` });
          continue;
        }

        const slug = slugify(pick(row, "slug") || title);

        const doc = {
          title: String(title).trim(),
          slug,
          description: pick(row, "description", "details") || "",
          category,
          subcategory: pick(row, "subcategory") || "",
          price,
          comparePrice: Number(pick(row, "compareprice", "compare_price", "mrp")) || 0,
          images: splitList(pick(row, "images", "image", "image_url", "image_urls")),
          sizes: splitList(pick(row, "sizes", "size")),
          colors: splitList(pick(row, "colors", "color")),
          stock: Number(pick(row, "stock", "quantity", "qty")) || 0,
          sku: pick(row, "sku", "code") || "",
          tags: splitList(pick(row, "tags", "tag")),
          featured: truthy(pick(row, "featured")),
          active: pick(row, "active") === undefined ? true : truthy(pick(row, "active")),
          sold: Number(pick(row, "sold")) || 0,
          rating: Number(pick(row, "rating")) || 4.6,
        };

        const existing = await Product.findOne({ slug });
        if (existing) {
          await Product.updateOne({ _id: existing._id }, doc);
          updated++;
        } else {
          await Product.create(doc);
          created++;
        }
      } catch (rowErr) {
        errors.push({ line: lineNo, message: rowErr.message });
      }
    }

    return NextResponse.json({
      ok: true,
      totalRows: rows.length,
      created,
      updated,
      failed: errors.length,
      errors: errors.slice(0, 50),
    });
  } catch (err) {
    console.error("bulk upload error:", err);
    return NextResponse.json(
      { error: err.message || "Bulk upload failed." },
      { status: 500 }
    );
  }
}

function pick(row, ...keys) {
  for (const k of keys) {
    const v = row[k];
    if (v !== undefined && String(v).trim() !== "") return String(v).trim();
  }
  return undefined;
}

function splitList(value) {
  if (!value) return [];
  return String(value)
    .split(/[,|]/)
    .map((v) => v.trim())
    .filter(Boolean);
}

function truthy(value) {
  if (value === undefined) return false;
  return ["true", "1", "yes", "y"].includes(String(value).toLowerCase().trim());
}
