import Link from "next/link";
import Reveal from "@/components/Reveal";
import ProductCard from "@/components/ProductCard";
import ShopFilters from "@/components/ShopFilters";
import { getProducts } from "@/lib/data";
import { CATEGORIES } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Shop",
  description: "Browse the full Sigma collection — women, men, accessories and footwear.",
};

const PER_PAGE = 12;

export default async function ShopPage({ searchParams }) {
  const sp = await searchParams;
  const category = sp?.category || "all";
  const q = sp?.q || "";
  const sort = sp?.sort || "new";
  const page = Math.max(Number(sp?.page || 1), 1);

  const { products, total, pages } = await getProducts({
    category,
    q,
    sort,
    page,
    limit: PER_PAGE,
  });

  const activeCategory = CATEGORIES.find((c) => c.slug === category);
  const heading = q
    ? `Results for “${q}”`
    : activeCategory
      ? activeCategory.name
      : "The Collection";

  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-16 pt-10 sm:px-6 lg:px-10 lg:pt-14">
      <nav className="text-[0.72rem] uppercase tracking-[0.16em] text-muted">
        <Link href="/" className="hover:text-ink">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{activeCategory?.name || "Shop"}</span>
      </nav>

      <header className="mt-6 border-b border-line pb-8">
        <h1 className="font-display text-5xl sm:text-6xl">{heading}</h1>
        <p className="mt-3 text-[0.88rem] text-muted">
          {total} {total === 1 ? "piece" : "pieces"}
          {activeCategory ? ` — ${activeCategory.tagline.toLowerCase()}` : ""}
        </p>
      </header>

      <ShopFilters category={category} sort={sort} q={q} />

      {products.length === 0 ? (
        <div className="border border-dashed border-line px-6 py-20 text-center">
          <p className="font-display text-3xl">Nothing here yet</p>
          <p className="mx-auto mt-3 max-w-sm text-[0.9rem] text-muted">
            {q
              ? "No pieces matched that search. Try a different word, or browse the full collection."
              : "This category has no products yet. Add some from the admin panel."}
          </p>
          <Link href="/shop" className="btn btn-outline mt-7">
            View all products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4 lg:gap-y-14">
          {products.map((p, i) => (
            <Reveal key={p._id} delay={(i % 4) * 70}>
              <ProductCard product={p} priority={i < 4} />
            </Reveal>
          ))}
        </div>
      )}

      {pages > 1 && (
        <div className="mt-16 flex items-center justify-center gap-2">
          {Array.from({ length: pages }).map((_, i) => {
            const n = i + 1;
            const params = new URLSearchParams();
            if (category !== "all") params.set("category", category);
            if (q) params.set("q", q);
            if (sort !== "new") params.set("sort", sort);
            params.set("page", String(n));

            return (
              <Link
                key={n}
                href={`/shop?${params.toString()}`}
                className={`grid h-10 w-10 place-items-center border text-[0.82rem] transition-colors ${
                  n === page
                    ? "border-ink bg-ink text-white"
                    : "border-line hover:border-ink"
                }`}
              >
                {n}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
