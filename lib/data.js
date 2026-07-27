import connectDB from "./db";
import Product from "@/models/Product";
import { cleanImageUrls } from "./utils";

/** Server-side product reads used directly by server components. */
function clean(doc) {
  return {
    ...doc,
    _id: doc._id.toString(),
    images: cleanImageUrls(doc.images),
    createdAt: doc.createdAt ? doc.createdAt.toISOString() : null,
    updatedAt: doc.updatedAt ? doc.updatedAt.toISOString() : null,
  };
}

export async function getProducts({
  category,
  q,
  sort = "new",
  limit = 24,
  page = 1,
  featured,
  minPrice,
  maxPrice,
} = {}) {
  try {
    await connectDB();

    const filter = { active: true };
    if (category && category !== "all") filter.category = category;
    if (featured) filter.featured = true;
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

    const sortMap = {
      new: { createdAt: -1 },
      best: { sold: -1, rating: -1 },
      "price-asc": { price: 1 },
      "price-desc": { price: -1 },
      rating: { rating: -1 },
    };

    const [docs, total] = await Promise.all([
      Product.find(filter)
        .sort(sortMap[sort] || sortMap.new)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    return {
      products: docs.map(clean),
      total,
      pages: Math.ceil(total / limit) || 1,
      page,
    };
  } catch (err) {
    console.error("getProducts failed:", err.message);
    return { products: [], total: 0, pages: 1, page: 1, error: true };
  }
}

export async function getProductBySlug(slug) {
  try {
    await connectDB();
    const doc = await Product.findOne({ slug }).lean();
    return doc ? clean(doc) : null;
  } catch (err) {
    console.error("getProductBySlug failed:", err.message);
    return null;
  }
}

export async function getProductById(id) {
  try {
    if (!/^[a-f\d]{24}$/i.test(id)) return null;
    await connectDB();
    const doc = await Product.findById(id).lean();
    return doc ? clean(doc) : null;
  } catch (err) {
    console.error("getProductById failed:", err.message);
    return null;
  }
}

export async function getRelatedProducts(product, limit = 4) {
  if (!product) return [];
  try {
    await connectDB();
    const docs = await Product.find({
      active: true,
      category: product.category,
      _id: { $ne: product._id },
    })
      .sort({ sold: -1 })
      .limit(limit)
      .lean();
    return docs.map(clean);
  } catch {
    return [];
  }
}

export async function getCategoryCounts() {
  try {
    await connectDB();
    const rows = await Product.aggregate([
      { $match: { active: true } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);
    return rows.reduce((acc, r) => ({ ...acc, [r._id]: r.count }), {});
  } catch {
    return {};
  }
}
