import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import { getSessionAdmin } from "@/lib/auth";
import { cleanImageUrls, slugify } from "@/lib/utils";

async function findProduct(id) {
  if (mongoose.Types.ObjectId.isValid(id)) {
    const byId = await Product.findById(id).lean();
    if (byId) return byId;
  }
  return Product.findOne({ slug: id }).lean();
}

export async function GET(_req, { params }) {
  try {
    const { id } = await params;
    await connectDB();
    const product = await findProduct(id);
    if (!product)
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({
      product: {
        ...product,
        _id: product._id.toString(),
        images: cleanImageUrls(product.images),
      },
    });
  } catch (err) {
    console.error("product GET error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  const admin = await getSessionAdmin();
  if (!admin)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;
    const body = await req.json();
    await connectDB();

    const update = {
      title: body.title,
      description: body.description || "",
      category: body.category,
      subcategory: body.subcategory || "",
      price: Number(body.price),
      comparePrice: Number(body.comparePrice || 0),
      images: toList(body.images),
      sizes: toList(body.sizes),
      colors: toList(body.colors),
      stock: Number(body.stock || 0),
      sku: body.sku || "",
      tags: toList(body.tags),
      featured: Boolean(body.featured),
      active: body.active !== false,
    };
    if (body.slug) update.slug = slugify(body.slug);

    const product = await Product.findByIdAndUpdate(id, update, {
      new: true,
    }).lean();

    if (!product)
      return NextResponse.json({ error: "Not found" }, { status: 404 });

    return NextResponse.json({
      product: { ...product, _id: product._id.toString() },
    });
  } catch (err) {
    console.error("product PUT error:", err);
    return NextResponse.json(
      { error: err.message || "Update failed" },
      { status: 500 }
    );
  }
}

export async function DELETE(_req, { params }) {
  const admin = await getSessionAdmin();
  if (!admin)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;
    await connectDB();
    await Product.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("product DELETE error:", err);
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}

function toList(value) {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
  if (typeof value === "string")
    return value
      .split(/[,|]/)
      .map((v) => v.trim())
      .filter(Boolean);
  return [];
}
