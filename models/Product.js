import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, default: "" },
    category: { type: String, required: true, index: true }, // women | men | accessories | footwear
    subcategory: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    comparePrice: { type: Number, default: 0 }, // MRP / strike-through
    images: { type: [String], default: [] },
    sizes: { type: [String], default: [] },
    colors: { type: [String], default: [] },
    stock: { type: Number, default: 0 },
    sku: { type: String, default: "" },
    tags: { type: [String], default: [] },
    rating: { type: Number, default: 4.6 },
    reviewCount: { type: Number, default: 0 },
    sold: { type: Number, default: 0 }, // drives "best selling"
    featured: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

ProductSchema.index({ title: "text", description: "text", tags: "text" });

export default mongoose.models.Product ||
  mongoose.model("Product", ProductSchema);
