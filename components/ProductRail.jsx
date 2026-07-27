"use client";

import { useRef } from "react";
import ProductCard from "./ProductCard";
import { ArrowRight } from "./icons";

/** Horizontally scrolling product row — swipes on mobile, arrows on desktop. */
export default function ProductRail({ products }) {
  const railRef = useRef(null);

  function scrollBy(dir) {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * (el.clientWidth * 0.7), behavior: "smooth" });
  }

  if (!products?.length) return null;

  return (
    <div className="relative mt-10">
      <div
        ref={railRef}
        className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:gap-5 sm:px-6 lg:px-10"
      >
        {products.map((p) => (
          <div
            key={p._id}
            className="w-[62vw] shrink-0 snap-start sm:w-[38vw] lg:w-[23%]"
          >
            <ProductCard product={p} />
          </div>
        ))}
      </div>

      <div className="mt-6 hidden justify-end gap-2 px-10 lg:flex">
        <button
          onClick={() => scrollBy(-1)}
          aria-label="Scroll left"
          className="grid h-11 w-11 place-items-center border border-line transition-colors hover:border-ink hover:bg-ink hover:text-white"
        >
          <ArrowRight className="h-4 w-4 rotate-180" />
        </button>
        <button
          onClick={() => scrollBy(1)}
          aria-label="Scroll right"
          className="grid h-11 w-11 place-items-center border border-line transition-colors hover:border-ink hover:bg-ink hover:text-white"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
