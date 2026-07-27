"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CATEGORIES, SIZES } from "@/lib/constants";

const BLANK = {
  title: "",
  slug: "",
  description: "",
  category: "women",
  subcategory: "",
  price: "",
  comparePrice: "",
  images: "",
  sizes: "",
  colors: "",
  stock: "",
  sku: "",
  tags: "",
  featured: false,
  active: true,
};

function toForm(product) {
  if (!product) return BLANK;
  return {
    ...BLANK,
    ...product,
    price: String(product.price ?? ""),
    comparePrice: String(product.comparePrice || ""),
    stock: String(product.stock ?? ""),
    images: (product.images || []).join(", "),
    sizes: (product.sizes || []).join(", "),
    colors: (product.colors || []).join(", "),
    tags: (product.tags || []).join(", "),
  };
}

export default function ProductForm({ product = null }) {
  const router = useRouter();
  const isEdit = Boolean(product);

  const [form, setForm] = useState(() => toForm(product));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    setError("");
  }

  function toggleSize(size) {
    const current = form.sizes
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const next = current.includes(size)
      ? current.filter((s) => s !== size)
      : [...current, size];
    set("sizes", next.join(", "));
  }

  const imageList = form.images
    .split(/[,|]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const selectedSizes = form.sizes
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.title.trim()) return setError("Title is required.");
    if (!form.price || Number(form.price) <= 0)
      return setError("Enter a valid price.");

    setSaving(true);
    const res = await fetch(
      isEdit ? `/api/products/${product._id}` : "/api/products",
      {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      }
    );
    const data = await res.json();
    setSaving(false);

    if (!res.ok) {
      setError(data.error || "Could not save the product.");
      return;
    }

    setSuccess(isEdit ? "Product updated." : "Product created.");
    if (!isEdit) setForm(BLANK);
    router.refresh();
    setTimeout(() => setSuccess(""), 3000);
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-5xl">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{isEdit ? "Edit" : "Manual entry"}</p>
          <h1 className="font-display mt-2 text-4xl">
            {isEdit ? "Edit product" : "Add a product"}
          </h1>
        </div>
        <Link href="/admin/products" className="btn btn-outline py-2.5">
          All products
        </Link>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        {/* main */}
        <div className="space-y-6">
          <Panel title="Basics">
            <div className="grid gap-5">
              <div>
                <label className="label">Product title *</label>
                <input
                  className="field"
                  value={form.title}
                  onChange={(e) => set("title", e.target.value)}
                  placeholder="Oversized Wool Blend Coat"
                  required
                />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea
                  rows={5}
                  className="field resize-none"
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  placeholder="Fabric, fit, styling notes…"
                />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="label">Category *</label>
                  <select
                    className="field"
                    value={form.category}
                    onChange={(e) => set("category", e.target.value)}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Subcategory</label>
                  <input
                    className="field"
                    value={form.subcategory}
                    onChange={(e) => set("subcategory", e.target.value)}
                    placeholder="Coats, Dresses, Sneakers…"
                  />
                </div>
              </div>
            </div>
          </Panel>

          <Panel title="Pricing & stock">
            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label className="label">Price (₹) *</label>
                <input
                  type="number"
                  min="0"
                  className="field"
                  value={form.price}
                  onChange={(e) => set("price", e.target.value)}
                  placeholder="4999"
                  required
                />
              </div>
              <div>
                <label className="label">Compare at (₹)</label>
                <input
                  type="number"
                  min="0"
                  className="field"
                  value={form.comparePrice}
                  onChange={(e) => set("comparePrice", e.target.value)}
                  placeholder="6999"
                />
              </div>
              <div>
                <label className="label">Stock</label>
                <input
                  type="number"
                  min="0"
                  className="field"
                  value={form.stock}
                  onChange={(e) => set("stock", e.target.value)}
                  placeholder="25"
                />
              </div>
            </div>
            <div className="mt-5">
              <label className="label">SKU</label>
              <input
                className="field"
                value={form.sku}
                onChange={(e) => set("sku", e.target.value)}
                placeholder="SG-COAT-001"
              />
            </div>
          </Panel>

          <Panel title="Variants">
            <div>
              <label className="label">Sizes</label>
              <div className="flex flex-wrap gap-2">
                {SIZES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleSize(s)}
                    className={`border px-4 py-2 text-[0.8rem] transition-colors ${
                      selectedSizes.includes(s)
                        ? "border-ink bg-ink text-white"
                        : "border-line hover:border-ink"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <input
                className="field mt-3"
                value={form.sizes}
                onChange={(e) => set("sizes", e.target.value)}
                placeholder="Or type sizes: S, M, L / 7, 8, 9"
              />
            </div>

            <div className="mt-5">
              <label className="label">Colours (comma separated)</label>
              <input
                className="field"
                value={form.colors}
                onChange={(e) => set("colors", e.target.value)}
                placeholder="Ecru, Charcoal, Olive"
              />
            </div>

            <div className="mt-5">
              <label className="label">Tags (comma separated)</label>
              <input
                className="field"
                value={form.tags}
                onChange={(e) => set("tags", e.target.value)}
                placeholder="winter, wool, bestseller"
              />
            </div>
          </Panel>
        </div>

        {/* side */}
        <div className="space-y-6">
          <Panel title="Images">
            <label className="label">Image URLs (comma separated)</label>
            <textarea
              rows={4}
              className="field resize-none text-[0.82rem]"
              value={form.images}
              onChange={(e) => set("images", e.target.value)}
              placeholder="https://…/front.jpg, https://…/back.jpg"
            />
            <p className="mt-2 text-[0.75rem] text-muted">
              The first image is used as the thumbnail; the second shows on hover.
            </p>

            {imageList.length > 0 && (
              <div className="mt-4 grid grid-cols-3 gap-2">
                {imageList.slice(0, 6).map((src, i) => (
                  <div
                    key={src + i}
                    className="relative aspect-[3/4] overflow-hidden bg-paper-2"
                  >
                    <Image
                      src={src}
                      alt={`Preview ${i + 1}`}
                      fill
                      sizes="120px"
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                ))}
              </div>
            )}
          </Panel>

          <Panel title="Visibility">
            <label className="flex items-center gap-3 text-[0.88rem]">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => set("active", e.target.checked)}
                className="h-4 w-4 accent-black"
              />
              Active — visible on the storefront
            </label>
            <label className="mt-4 flex items-center gap-3 text-[0.88rem]">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => set("featured", e.target.checked)}
                className="h-4 w-4 accent-black"
              />
              Featured
            </label>
          </Panel>

          <div className="border border-line bg-white p-5">
            {error && (
              <p className="mb-4 border border-red-200 bg-red-50 p-3 text-[0.82rem] text-red-700">
                {error}
              </p>
            )}
            {success && (
              <p className="mb-4 border border-green-200 bg-green-50 p-3 text-[0.82rem] text-green-700">
                {success}
              </p>
            )}
            <button type="submit" disabled={saving} className="btn btn-primary w-full">
              {saving ? "Saving…" : isEdit ? "Save changes" : "Publish product"}
            </button>
            {isEdit && (
              <Link
                href={`/product/${product.slug}`}
                target="_blank"
                className="btn btn-outline mt-3 w-full"
              >
                View on storefront
              </Link>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}

function Panel({ title, children }) {
  return (
    <section className="border border-line bg-white">
      <h2 className="border-b border-line px-5 py-4 text-[0.78rem] uppercase tracking-[0.16em]">
        {title}
      </h2>
      <div className="p-5">{children}</div>
    </section>
  );
}
