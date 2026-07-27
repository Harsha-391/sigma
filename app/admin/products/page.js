"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { formatPrice } from "@/lib/utils";
import { CATEGORIES } from "@/lib/constants";
import { PlusIcon, SearchIcon, TrashIcon, UploadIcon } from "@/components/icons";

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("all");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ all: "1", limit: "100" });
    if (q) params.set("q", q);
    if (category !== "all") params.set("category", category);

    const res = await fetch(`/api/products?${params}`, { cache: "no-store" });
    const data = await res.json();
    setProducts(data.products || []);
    setLoading(false);
  }, [q, category]);

  useEffect(() => {
    const id = setTimeout(load, 250);
    return () => clearTimeout(id);
  }, [load]);

  async function remove(product) {
    if (!confirm(`Delete “${product.title}”? This cannot be undone.`)) return;
    setBusyId(product._id);
    const res = await fetch(`/api/products/${product._id}`, { method: "DELETE" });
    setBusyId(null);
    if (res.ok) setProducts((p) => p.filter((x) => x._id !== product._id));
  }

  return (
    <div className="mx-auto max-w-6xl">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Catalogue</p>
          <h1 className="font-display mt-2 text-4xl">Products</h1>
          <p className="mt-2 text-[0.85rem] text-muted">
            {loading ? "Loading…" : `${products.length} products`}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/products/new" className="btn btn-primary py-3">
            <PlusIcon className="h-4 w-4" />
            Add product
          </Link>
          <Link href="/admin/bulk-upload" className="btn btn-outline py-3">
            <UploadIcon className="h-4 w-4" />
            CSV upload
          </Link>
        </div>
      </header>

      {/* filters */}
      <div className="mt-8 flex flex-wrap gap-3">
        <div className="relative flex-1 sm:min-w-[240px]">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            className="field pl-10"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products…"
          />
        </div>
        <select
          className="field sm:w-52"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* table */}
      <div className="mt-6 border border-line bg-white">
        {loading ? (
          <div className="space-y-3 p-5">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="skeleton h-14 w-full" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <p className="font-display text-2xl">No products found</p>
            <p className="mt-2 text-[0.85rem] text-muted">
              Add one manually or import a CSV to fill the catalogue.
            </p>
          </div>
        ) : (
          <>
            {/* desktop */}
            <table className="hidden w-full text-left sm:table">
              <thead>
                <tr className="border-b border-line text-[0.68rem] uppercase tracking-[0.14em] text-muted">
                  <th className="px-5 py-3 font-normal">Product</th>
                  <th className="px-3 py-3 font-normal">Category</th>
                  <th className="px-3 py-3 font-normal">Price</th>
                  <th className="px-3 py-3 font-normal">Stock</th>
                  <th className="px-3 py-3 font-normal">Sold</th>
                  <th className="px-3 py-3 font-normal">Status</th>
                  <th className="px-5 py-3 text-right font-normal">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {products.map((p) => (
                  <tr key={p._id} className="text-[0.85rem]">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Thumb product={p} />
                        <div className="min-w-0">
                          <p className="truncate">{p.title}</p>
                          <p className="truncate text-[0.72rem] text-muted">
                            {p.sku || p.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 capitalize text-muted">{p.category}</td>
                    <td className="px-3 py-3">{formatPrice(p.price)}</td>
                    <td className="px-3 py-3">
                      <span className={p.stock <= 5 ? "text-red-700" : ""}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-muted">{p.sold || 0}</td>
                    <td className="px-3 py-3">
                      <span
                        className={`px-2 py-1 text-[0.66rem] uppercase tracking-[0.1em] ${
                          p.active
                            ? "bg-green-50 text-green-700"
                            : "bg-paper-2 text-muted"
                        }`}
                      >
                        {p.active ? "Live" : "Hidden"}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-3">
                        <Link
                          href={`/admin/products/${p._id}`}
                          className="text-[0.78rem] underline underline-offset-4"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => remove(p)}
                          disabled={busyId === p._id}
                          className="text-red-700 disabled:opacity-40"
                          aria-label={`Delete ${p.title}`}
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* mobile */}
            <ul className="divide-y divide-line sm:hidden">
              {products.map((p) => (
                <li key={p._id} className="flex gap-3 p-4">
                  <Thumb product={p} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[0.9rem]">{p.title}</p>
                    <p className="mt-1 text-[0.75rem] text-muted">
                      {formatPrice(p.price)} · {p.stock} in stock ·{" "}
                      {p.active ? "Live" : "Hidden"}
                    </p>
                    <div className="mt-2.5 flex gap-4">
                      <Link
                        href={`/admin/products/${p._id}`}
                        className="text-[0.78rem] underline underline-offset-4"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => remove(p)}
                        className="text-[0.78rem] text-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

function Thumb({ product }) {
  const src = product.images?.[0];
  return (
    <div className="relative aspect-square w-12 shrink-0 overflow-hidden bg-paper-2">
      {src ? (
        <Image
          src={src}
          alt={product.title}
          fill
          sizes="48px"
          className="object-cover"
          unoptimized
        />
      ) : null}
    </div>
  );
}
