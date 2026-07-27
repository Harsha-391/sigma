"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useStore } from "./StoreProvider";
import { cleanImageUrls, discountPercent, formatPrice } from "@/lib/utils";
import {
  ChevronDown,
  HeartIcon,
  RefreshIcon,
  ShieldIcon,
  StarIcon,
  TruckIcon,
} from "./icons";

export default function ProductDetail({ product }) {
  const router = useRouter();
  const { addToCart, toggleWishlist, isWishlisted } = useStore();

  const images = cleanImageUrls(product.images);
  const [active, setActive] = useState(0);
  const [size, setSize] = useState(product.sizes?.[0] || "");
  const [color, setColor] = useState(product.colors?.[0] || "");
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");

  const off = discountPercent(product.price, product.comparePrice);
  const soldOut = product.stock <= 0;
  const saved = isWishlisted(product._id);

  function validate() {
    if (product.sizes?.length && !size) {
      setError("Please choose a size.");
      return false;
    }
    setError("");
    return true;
  }

  function handleAdd() {
    if (!validate()) return;
    addToCart(product, { size, color, qty });
  }

  function handleBuyNow() {
    if (!validate()) return;
    addToCart(product, { size, color, qty, silent: true });
    router.push("/checkout");
  }

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
      {/* ---------------- gallery ---------------- */}
      <div className="flex flex-col-reverse gap-4 sm:flex-row">
        {images.length > 1 && (
          <div className="no-scrollbar flex gap-3 overflow-x-auto sm:w-20 sm:flex-col sm:overflow-visible">
            {images.map((src, i) => (
              <button
                key={src + i}
                onClick={() => setActive(i)}
                className={`relative aspect-[3/4] w-16 shrink-0 overflow-hidden border transition-colors sm:w-full ${
                  active === i ? "border-ink" : "border-transparent hover:border-line"
                }`}
              >
                <Image
                  src={src}
                  alt={`${product.title} view ${i + 1}`}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}

        <div className="relative aspect-[3/4] flex-1 overflow-hidden bg-paper-2">
          {images[active] ? (
            <Image
              src={images[active]}
              alt={product.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover"
            />
          ) : (
            <div className="grid h-full place-items-center">
              <span
                className="font-display text-2xl text-muted/60"
                style={{ letterSpacing: "0.3em" }}
              >
                SIGMA
              </span>
            </div>
          )}
          {off > 0 && (
            <span className="absolute left-4 top-4 bg-ink px-2.5 py-1.5 text-[0.62rem] uppercase tracking-[0.14em] text-white">
              −{off}% off
            </span>
          )}
        </div>
      </div>

      {/* ---------------- info ---------------- */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <p className="eyebrow">{product.category}</p>
        <h1 className="font-display mt-3 text-4xl leading-tight sm:text-5xl">
          {product.title}
        </h1>

        <div className="mt-4 flex items-center gap-3">
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <StarIcon
                key={n}
                filled={n <= Math.round(product.rating || 0)}
                className="h-3.5 w-3.5 text-ink"
              />
            ))}
          </div>
          <span className="text-[0.8rem] text-muted">
            {(product.rating || 0).toFixed(1)}
            {product.reviewCount ? ` · ${product.reviewCount} reviews` : ""}
          </span>
        </div>

        <div className="mt-6 flex items-baseline gap-3">
          <span className="text-2xl">{formatPrice(product.price)}</span>
          {off > 0 && (
            <>
              <span className="text-[1rem] text-muted line-through">
                {formatPrice(product.comparePrice)}
              </span>
              <span className="text-[0.8rem] text-green-700">Save {off}%</span>
            </>
          )}
        </div>
        <p className="mt-1.5 text-[0.75rem] text-muted">
          Inclusive of all taxes · Free shipping over ₹2,999
        </p>

        {product.description && (
          <p className="mt-7 max-w-lg text-[0.94rem] leading-relaxed text-ink-soft/85">
            {product.description}
          </p>
        )}

        {/* colors */}
        {product.colors?.length > 0 && (
          <div className="mt-8">
            <p className="label">Colour — {color}</p>
            <div className="flex flex-wrap gap-2">
              {product.colors.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`border px-4 py-2 text-[0.78rem] transition-colors ${
                    color === c
                      ? "border-ink bg-ink text-white"
                      : "border-line hover:border-ink"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* sizes */}
        {product.sizes?.length > 0 && (
          <div className="mt-7">
            <div className="flex items-center justify-between">
              <p className="label">Size</p>
              <button className="mb-2 text-[0.72rem] text-muted underline underline-offset-4">
                Size guide
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setSize(s);
                    setError("");
                  }}
                  className={`min-w-[3.2rem] border px-3 py-2.5 text-[0.8rem] transition-colors ${
                    size === s
                      ? "border-ink bg-ink text-white"
                      : "border-line hover:border-ink"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* qty */}
        <div className="mt-7">
          <p className="label">Quantity</p>
          <div className="inline-flex items-center border border-line">
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="px-4 py-2.5 text-lg transition-colors hover:bg-paper-2"
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span className="w-12 text-center text-[0.9rem]">{qty}</span>
            <button
              onClick={() => setQty((q) => q + 1)}
              className="px-4 py-2.5 text-lg transition-colors hover:bg-paper-2"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
          {product.stock > 0 && product.stock <= 5 && (
            <p className="mt-2.5 text-[0.78rem] text-red-700">
              Only {product.stock} left in stock
            </p>
          )}
        </div>

        {error && <p className="mt-5 text-[0.82rem] text-red-700">{error}</p>}

        {/* actions */}
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={handleAdd}
            disabled={soldOut}
            className="btn btn-primary flex-1"
          >
            {soldOut ? "Sold out" : "Add to bag"}
          </button>
          <button
            onClick={handleBuyNow}
            disabled={soldOut}
            className="btn btn-outline flex-1"
          >
            Buy it now
          </button>
          <button
            onClick={() => toggleWishlist(product._id, product.title)}
            aria-label="Save to wishlist"
            className="grid h-[46px] w-full place-items-center border border-line transition-colors hover:border-ink sm:w-[52px]"
          >
            <HeartIcon filled={saved} className="h-5 w-5" />
          </button>
        </div>

        {/* assurances */}
        <div className="mt-9 grid gap-4 border-y border-line py-6 sm:grid-cols-3">
          {[
            [TruckIcon, "Ships in 24h"],
            [RefreshIcon, "15-day returns"],
            [ShieldIcon, "Secure payment"],
          ].map(([Icon, label]) => (
            <div key={label} className="flex items-center gap-2.5">
              <Icon className="h-5 w-5 text-ink-soft" />
              <span className="text-[0.8rem] text-ink-soft">{label}</span>
            </div>
          ))}
        </div>

        {/* details */}
        <div className="mt-2">
          <Accordion title="Details & fit" defaultOpen>
            <ul className="space-y-2">
              {product.sku && <li>SKU: {product.sku}</li>}
              <li>Category: {product.category}</li>
              {product.subcategory && <li>Style: {product.subcategory}</li>}
              {product.sizes?.length > 0 && (
                <li>Available sizes: {product.sizes.join(", ")}</li>
              )}
              <li>Model is 5&apos;9&quot; and wears a size M.</li>
              <li>Dry clean recommended · Do not bleach.</li>
            </ul>
          </Accordion>
          <Accordion title="Shipping & returns">
            <p>
              Dispatched within 24 hours. Delivery across India in 3–6 working
              days. Returns and exchanges accepted within 15 days of delivery on
              unworn pieces with tags intact.
            </p>
          </Accordion>
        </div>
      </div>
    </div>
  );
}

function Accordion({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-line">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between py-4 text-left text-[0.8rem] uppercase tracking-[0.14em]"
      >
        {title}
        <ChevronDown
          className={`h-4 w-4 transition-transform duration-400 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      <div
        className={`overflow-hidden transition-[max-height,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="pb-5 text-[0.88rem] leading-relaxed text-muted">
          {children}
        </div>
      </div>
    </div>
  );
}
