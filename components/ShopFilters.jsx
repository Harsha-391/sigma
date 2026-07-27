"use client";

import { useRouter } from "next/navigation";
import { CATEGORIES } from "@/lib/constants";
import { ChevronDown } from "./icons";

const SORTS = [
  { value: "new", label: "Newest" },
  { value: "best", label: "Best selling" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
];

export default function ShopFilters({ category, sort, q }) {
  const router = useRouter();

  function go(next) {
    const params = new URLSearchParams();
    const cat = next.category ?? category;
    const s = next.sort ?? sort;
    if (cat && cat !== "all") params.set("category", cat);
    if (q) params.set("q", q);
    if (s && s !== "new") params.set("sort", s);
    const query = params.toString();
    router.push(query ? `/shop?${query}` : "/shop");
  }

  const tabs = [{ slug: "all", name: "All" }, ...CATEGORIES];

  return (
    <div className="sticky top-[68px] z-30 -mx-5 mb-10 border-b border-line bg-paper/90 px-5 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
      <div className="flex items-center justify-between gap-4">
        <div className="no-scrollbar -mx-1 flex flex-1 gap-1 overflow-x-auto px-1">
          {tabs.map((t) => (
            <button
              key={t.slug}
              onClick={() => go({ category: t.slug })}
              className={`shrink-0 whitespace-nowrap px-3.5 py-2 text-[0.72rem] uppercase tracking-[0.14em] transition-colors ${
                category === t.slug
                  ? "bg-ink text-white"
                  : "text-muted hover:text-ink"
              }`}
            >
              {t.name}
            </button>
          ))}
        </div>

        <div className="relative shrink-0">
          <select
            value={sort}
            onChange={(e) => go({ sort: e.target.value })}
            className="appearance-none border border-line bg-white py-2 pl-3.5 pr-9 text-[0.72rem] uppercase tracking-[0.12em] outline-none transition-colors focus:border-ink"
            aria-label="Sort products"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        </div>
      </div>
    </div>
  );
}
