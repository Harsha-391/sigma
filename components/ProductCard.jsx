"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "./StoreProvider";
import { HeartIcon } from "./icons";
import { cleanImageUrls, discountPercent, formatPrice } from "@/lib/utils";

export default function ProductCard({ product, priority = false }) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const [hovered, setHovered] = useState(false);

  const images = cleanImageUrls(product.images);
  const primary = images[0];
  const secondary = images[1];
  const off = discountPercent(product.price, product.comparePrice);
  const saved = isWishlisted(product._id);
  const soldOut = product.stock <= 0;

  return (
    <article
      className="group relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Link
        href={`/product/${product.slug}`}
        className="relative block aspect-[3/4] overflow-hidden bg-paper-2"
      >
        {primary ? (
          <>
            <Image
              src={primary}
              alt={product.title}
              fill
              priority={priority}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className={`object-cover transition-all duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                secondary && hovered ? "opacity-0" : "opacity-100"
              } ${hovered ? "scale-[1.04]" : "scale-100"}`}
            />
            {secondary && (
              <Image
                src={secondary}
                alt=""
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className={`object-cover transition-opacity duration-[900ms] ${
                  hovered ? "opacity-100" : "opacity-0"
                }`}
              />
            )}
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span
              className="font-display text-lg text-muted/60"
              style={{ letterSpacing: "0.3em" }}
            >
              SIGMA
            </span>
          </div>
        )}

        {/* badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {off > 0 && (
            <span className="bg-ink px-2 py-1 text-[0.6rem] uppercase tracking-[0.14em] text-white">
              −{off}%
            </span>
          )}
          {soldOut && (
            <span className="bg-white/95 px-2 py-1 text-[0.6rem] uppercase tracking-[0.14em]">
              Sold out
            </span>
          )}
        </div>

        {/* quick add — desktop */}
        <div
          className={`absolute inset-x-3 bottom-3 hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:block ${
            hovered ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
          }`}
        >
          <button
            disabled={soldOut}
            onClick={(e) => {
              e.preventDefault();
              addToCart(product, { size: product.sizes?.[0] || "" });
            }}
            className="w-full bg-white/95 py-3 text-[0.68rem] uppercase tracking-[0.18em] backdrop-blur transition-colors hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-white/95 disabled:hover:text-ink"
          >
            {soldOut ? "Sold out" : "Quick add"}
          </button>
        </div>
      </Link>

      {/* wishlist */}
      <button
        onClick={() => toggleWishlist(product._id, product.title)}
        aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
        className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/85 backdrop-blur transition-all hover:scale-105 hover:bg-white"
      >
        <HeartIcon
          filled={saved}
          className={`h-[17px] w-[17px] ${saved ? "text-ink" : "text-ink-soft"}`}
        />
      </button>

      <div className="pt-3.5">
        <p className="text-[0.62rem] uppercase tracking-[0.2em] text-muted">
          {product.category}
        </p>
        <h3 className="mt-1.5 text-[0.94rem] leading-snug">
          <Link href={`/product/${product.slug}`} className="hover:opacity-70">
            {product.title}
          </Link>
        </h3>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="text-[0.94rem]">{formatPrice(product.price)}</span>
          {off > 0 && (
            <span className="text-[0.8rem] text-muted line-through">
              {formatPrice(product.comparePrice)}
            </span>
          )}
        </div>
      </div>

      {/* quick add — mobile */}
      <button
        disabled={soldOut}
        onClick={() => addToCart(product, { size: product.sizes?.[0] || "" })}
        className="mt-3 w-full border border-line py-2.5 text-[0.66rem] uppercase tracking-[0.18em] transition-colors active:bg-ink active:text-white disabled:opacity-50 sm:hidden"
      >
        {soldOut ? "Sold out" : "Add to bag"}
      </button>
    </article>
  );
}
