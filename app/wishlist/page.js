"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { useStore } from "@/components/StoreProvider";
import { HeartIcon } from "@/components/icons";

export default function WishlistPage() {
  const { wishlist, ready } = useStore();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ready) return;

    if (wishlist.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    fetch(`/api/products?ids=${wishlist.join(",")}&limit=100`, {
      cache: "no-store",
    })
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setProducts(data.products || []);
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [wishlist, ready]);

  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-16 pt-10 sm:px-6 lg:px-10">
      <header className="border-b border-line pb-7">
        <p className="eyebrow">Saved for later</p>
        <h1 className="font-display mt-3 text-5xl">Wishlist</h1>
        <p className="mt-2 text-[0.88rem] text-muted">
          {wishlist.length} {wishlist.length === 1 ? "piece" : "pieces"} saved
        </p>
      </header>

      {loading && ready && wishlist.length > 0 ? (
        <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
          {wishlist.slice(0, 4).map((id) => (
            <div key={id} className="skeleton aspect-[3/4] w-full" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="flex min-h-[45vh] flex-col items-center justify-center text-center">
          <HeartIcon className="h-10 w-10 text-muted" />
          <h2 className="font-display mt-6 text-3xl">Nothing saved yet</h2>
          <p className="mt-3 max-w-sm text-[0.9rem] text-muted">
            Tap the heart on any piece to keep it here — your wishlist follows
            you once you sign in.
          </p>
          <Link href="/shop" className="btn btn-primary mt-8">
            Browse the collection
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4 lg:gap-y-14">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
