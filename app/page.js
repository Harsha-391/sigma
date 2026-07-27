import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import ProductCard from "@/components/ProductCard";
import ProductRail from "@/components/ProductRail";
import { getCategoryCounts, getProducts } from "@/lib/data";
import { CATEGORIES } from "@/lib/constants";
import { ArrowRight } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ products: best }, { products: fresh }, counts] = await Promise.all([
    getProducts({ sort: "best", limit: 8 }),
    getProducts({ sort: "new", limit: 10 }),
    getCategoryCounts(),
  ]);

  return (
    <>
      <Hero />
      <Categories counts={counts} />
      <BestSellers products={best} />
      <Editorial />
      <NewArrivals products={fresh} />
      <MembersBanner />
    </>
  );
}

/* ----------------------------- hero ----------------------------- */

function Hero() {
  return (
    <section className="relative -mt-[68px] flex min-h-[92svh] items-center overflow-hidden pt-[68px]">
      <div className="absolute inset-0">
        <Image
          src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=2000&q=80"
          alt="Sigma autumn collection"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[50%_35%]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-paper via-paper/80 to-paper/10 sm:via-paper/60 sm:to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-paper to-transparent" />
      </div>

      <div className="relative mx-auto w-full max-w-[1400px] px-5 py-20 sm:px-6 lg:px-10">
        <div className="max-w-xl">
          <p className="eyebrow animate-fade-up" style={{ animationDelay: "80ms" }}>
            Autumn / Winter 26
          </p>

          <h1
            className="animate-fade-up font-display mt-5 text-[3.1rem] leading-[0.98] sm:text-[4.6rem] lg:text-[5.6rem]"
            style={{ animationDelay: "180ms" }}
          >
            Quiet pieces,
            <br />
            <span className="italic text-ink-soft">loud presence.</span>
          </h1>

          <p
            className="animate-fade-up mt-6 max-w-md text-[0.98rem] leading-relaxed text-ink-soft/80"
            style={{ animationDelay: "300ms" }}
          >
            A wardrobe built on restraint — natural fabric, precise cuts and
            colour that stays with you long past the season.
          </p>

          <div
            className="animate-fade-up mt-9 flex flex-wrap items-center gap-3"
            style={{ animationDelay: "420ms" }}
          >
            <Link href="/shop" className="btn btn-primary">
              Shop the collection
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/shop?sort=best" className="btn btn-outline">
              Best sellers
            </Link>
          </div>

          <div
            className="animate-fade-up mt-14 flex gap-8 border-t border-line pt-6 sm:gap-10"
            style={{ animationDelay: "540ms" }}
          >
            {[
              ["Small-batch", "Limited runs"],
              ["Free ship", "Over ₹2,999"],
              ["15 days", "Easy returns"],
            ].map(([a, b]) => (
              <div key={a}>
                <p className="font-display text-xl">{a}</p>
                <p className="mt-0.5 text-[0.66rem] uppercase tracking-[0.16em] text-muted">
                  {b}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------- categories -------------------------- */

function Categories({ counts }) {
  return (
    <section className="mx-auto max-w-[1400px] px-5 py-20 sm:px-6 lg:px-10 lg:py-28">
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Categories</p>
          <h2 className="font-display mt-3 text-4xl sm:text-5xl">Find your edit</h2>
        </div>
        <Link
          href="/shop"
          className="link-underline text-[0.75rem] uppercase tracking-[0.18em]"
        >
          View everything
        </Link>
      </Reveal>

      <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {CATEGORIES.map((cat, i) => (
          <Reveal key={cat.slug} delay={i * 90}>
            <Link
              href={`/shop?category=${cat.slug}`}
              className="group relative block aspect-[3/4] overflow-hidden bg-paper-2"
            >
              <Image
                src={cat.image}
                alt={cat.name}
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-paper sm:p-5">
                <p className="text-[0.6rem] uppercase tracking-[0.22em] opacity-70">
                  {counts[cat.slug] ? `${counts[cat.slug]} pieces` : cat.tagline}
                </p>
                <h3 className="font-display mt-1.5 text-2xl sm:text-3xl">
                  {cat.name}
                </h3>
                <span className="mt-2 inline-flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.18em] opacity-0 transition-all duration-500 group-hover:opacity-100">
                  Shop <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ------------------------- best sellers ------------------------- */

function BestSellers({ products }) {
  return (
    <section className="border-y border-line bg-paper-2/40">
      <div className="mx-auto max-w-[1400px] px-5 py-20 sm:px-6 lg:px-10 lg:py-28">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Loved most</p>
            <h2 className="font-display mt-3 text-4xl sm:text-5xl">Best selling</h2>
          </div>
          <Link
            href="/shop?sort=best"
            className="link-underline text-[0.75rem] uppercase tracking-[0.18em]"
          >
            See all best sellers
          </Link>
        </Reveal>

        {products.length === 0 ? (
          <EmptyCatalogue />
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
            {products.map((p, i) => (
              <Reveal key={p._id} delay={(i % 4) * 90}>
                <ProductCard product={p} priority={i < 4} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* --------------------------- editorial -------------------------- */

function Editorial() {
  return (
    <section className="mx-auto max-w-[1400px] px-5 py-20 sm:px-6 lg:px-10 lg:py-28">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal className="relative aspect-[4/5] overflow-hidden bg-paper-2 lg:aspect-[5/6]">
          <Image
            src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=1400&q=80"
            alt="Inside the Sigma atelier"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </Reveal>

        <Reveal delay={120}>
          <p className="eyebrow">The house</p>
          <h2 className="font-display mt-4 text-4xl leading-tight sm:text-5xl">
            Made slowly,
            <br />
            <span className="italic">worn for years.</span>
          </h2>
          <p className="mt-6 max-w-lg text-[0.98rem] leading-relaxed text-ink-soft/80">
            Every Sigma piece starts with the cloth. We work with mills that
            share our patience — long-staple cotton, wool that softens with
            wear, linen that ages honestly. Nothing is made in volume, and
            nothing is designed to be replaced next season.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-6 sm:max-w-md">
            {[
              ["120+", "Pieces in the archive"],
              ["4.8/5", "Average customer rating"],
              ["15 days", "No-questions returns"],
              ["Pan-India", "Delivery in 3–6 days"],
            ].map(([a, b]) => (
              <div key={b} className="border-t border-line pt-4">
                <p className="font-display text-2xl">{a}</p>
                <p className="mt-1 text-[0.78rem] text-muted">{b}</p>
              </div>
            ))}
          </div>

          <Link href="/shop" className="btn btn-outline mt-9">
            Explore the archive
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------- new arrivals ------------------------- */

function NewArrivals({ products }) {
  if (!products.length) return null;

  return (
    <section className="overflow-hidden py-6 lg:py-10">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Just landed</p>
            <h2 className="font-display mt-3 text-4xl sm:text-5xl">New arrivals</h2>
          </div>
          <Link
            href="/shop?sort=new"
            className="link-underline text-[0.75rem] uppercase tracking-[0.18em]"
          >
            Shop new in
          </Link>
        </Reveal>
      </div>

      <ProductRail products={products} />
    </section>
  );
}

/* ------------------------ members banner ------------------------ */

function MembersBanner() {
  return (
    <section className="mx-auto max-w-[1400px] px-5 pb-4 pt-16 sm:px-6 lg:px-10 lg:pt-24">
      <Reveal className="relative overflow-hidden bg-ink px-6 py-16 text-paper sm:px-12 lg:py-24">
        <div className="relative z-10 mx-auto max-w-2xl text-center">
          <p className="text-[0.66rem] uppercase tracking-[0.28em] text-white/50">
            Members
          </p>
          <h2 className="font-display mt-4 text-4xl leading-tight sm:text-5xl">
            Early access to every drop
          </h2>
          <p className="mx-auto mt-5 max-w-md text-[0.95rem] leading-relaxed text-white/60">
            Create a Sigma account for saved wishlists, faster checkout and a
            48-hour head start on new collections.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/register" className="btn bg-paper text-ink hover:bg-white">
              Create account
            </Link>
            <Link
              href="/shop"
              className="btn border border-white/30 text-white hover:bg-white hover:text-ink"
            >
              Continue shopping
            </Link>
          </div>
        </div>

        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/[0.04] blur-2xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-sand/10 blur-3xl" />
      </Reveal>
    </section>
  );
}

function EmptyCatalogue() {
  return (
    <div className="mt-10 border border-dashed border-line bg-white/60 px-6 py-16 text-center">
      <p className="font-display text-2xl">The catalogue is empty</p>
      <p className="mx-auto mt-3 max-w-md text-[0.9rem] text-muted">
        Add products from the admin panel — manually or with a CSV bulk upload —
        and they will appear here instantly.
      </p>
      <Link href="/admin/login" className="btn btn-outline mt-7">
        Open admin panel
      </Link>
    </div>
  );
}
