import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import { getSessionAdmin } from "@/lib/auth";
import { cleanImageUrls, slugify } from "@/lib/utils";

/** GET /api/products?category=&q=&sort=&limit=&page=&featured=&best= */
export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);

    const category = searchParams.get("category");
    const q = searchParams.get("q");
    const sort = searchParams.get("sort") || "new";
    const limit = Math.min(Number(searchParams.get("limit") || 24), 100);
    const page = Math.max(Number(searchParams.get("page") || 1), 1);
    const featured = searchParams.get("featured");
    const best = searchParams.get("best");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const includeInactive = searchParams.get("all") === "1";
    const ids = searchParams.get("ids");

    const filter = {};
    if (!includeInactive) filter.active = true;
    if (ids) {
      const list = ids
        .split(",")
        .map((s) => s.trim())
        .filter((s) => /^[a-f\d]{24}$/i.test(s));
      filter._id = { $in: list };
    }
    if (category && category !== "all") filter.category = category;
    if (featured === "1") filter.featured = true;
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
        { tags: { $regex: q, $options: "i" } },
        { category: { $regex: q, $options: "i" } },
      ];
    }
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    let sortSpec = { createdAt: -1 };
    if (best === "1" || sort === "best") sortSpec = { sold: -1, rating: -1 };
    if (sort === "price-asc") sortSpec = { price: 1 };
    if (sort === "price-desc") sortSpec = { price: -1 };
    if (sort === "rating") sortSpec = { rating: -1 };

    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort(sortSpec)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    return NextResponse.json({
      products: products.map(serialize),
      total,
      page,
      pages: Math.ceil(total / limit) || 1,
    });
  } catch (err) {
    console.error("products GET error:", err);
    return NextResponse.json(
      { products: [], total: 0, error: "Could not load products." },
      { status: 200 }
    );
  }
}

/** POST /api/products — admin only, manual product entry */
export async function POST(req) {
  const admin = await getSessionAdmin();
  if (!admin)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    if (!body.title || body.price === undefined || !body.category) {
      return NextResponse.json(
        { error: "Title, price and category are required." },
        { status: 400 }
      );
    }

    await connectDB();

    let slug = body.slug ? slugify(body.slug) : slugify(body.title);
    if (await Product.findOne({ slug })) {
      slug = `${slug}-${Date.now().toString().slice(-5)}`;
    }

    const product = await Product.create({
      title: body.title,
      slug,
      description: body.description || "",
      category: body.category,
      subcategory: body.subcategory || "",
      price: Number(body.price),
      comparePrice: Number(body.comparePrice || 0),
      images: normalizeList(body.images),
      sizes: normalizeList(body.sizes),
      colors: normalizeList(body.colors),
      stock: Number(body.stock || 0),
      sku: body.sku || "",
      tags: normalizeList(body.tags),
      featured: Boolean(body.featured),
      active: body.active !== false,
      sold: Number(body.sold || 0),
      rating: Number(body.rating || 4.6),
    });

    return NextResponse.json({ product: serialize(product.toObject()) });
  } catch (err) {
    console.error("products POST error:", err);
    return NextResponse.json(
      { error: err.message || "Could not create product." },
      { status: 500 }
    );
  }
}

function normalizeList(value) {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
  if (typeof value === "string")
    return value
      .split(/[,|]/)
      .map((v) => v.trim())
      .filter(Boolean);
  return [];
}

export function serialize(p) {
  return {
    ...p,
    _id: p._id?.toString?.() || p._id,
    images: cleanImageUrls(p.images),
  };
}
