"use client";

import Image from "next/image";
import Link from "next/link";
import { useStore } from "@/components/StoreProvider";
import { formatPrice } from "@/lib/utils";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "@/lib/constants";
import { BagIcon, TrashIcon, ArrowRight } from "@/components/icons";

export default function CartPage() {
  const { cart, cartSubtotal, updateQty, removeFromCart, lineKey, ready } =
    useStore();

  const shipping =
    cartSubtotal >= FREE_SHIPPING_THRESHOLD || cartSubtotal === 0
      ? 0
      : SHIPPING_FEE;
  const total = cartSubtotal + shipping;
  const toFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100);

  if (!ready) {
    return (
      <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-6 lg:px-10">
        <div className="skeleton h-8 w-48" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="skeleton h-36 w-full" />
            ))}
          </div>
          <div className="skeleton h-64 w-full" />
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto flex min-h-[62vh] max-w-lg flex-col items-center justify-center px-6 text-center">
        <BagIcon className="h-10 w-10 text-muted" />
        <h1 className="font-display mt-6 text-4xl">Your bag is empty</h1>
        <p className="mt-3 text-[0.92rem] text-muted">
          Nothing here yet. Browse the collection and add the pieces you love.
        </p>
        <Link href="/shop" className="btn btn-primary mt-8">
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-16 pt-10 sm:px-6 lg:px-10">
      <header className="border-b border-line pb-7">
        <p className="eyebrow">Step 1 of 2</p>
        <h1 className="font-display mt-3 text-5xl">Shopping bag</h1>
        <p className="mt-2 text-[0.88rem] text-muted">
          {cart.length} {cart.length === 1 ? "line" : "lines"} in your bag
        </p>
      </header>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
        {/* items */}
        <div>
          {/* free shipping meter */}
          <div className="mb-8 border border-line bg-white p-4">
            <p className="text-[0.82rem]">
              {toFreeShipping > 0 ? (
                <>
                  Add <strong>{formatPrice(toFreeShipping)}</strong> more for free
                  shipping
                </>
              ) : (
                <>You&apos;ve unlocked free shipping ✓</>
              )}
            </p>
            <div className="mt-3 h-[3px] w-full bg-paper-2">
              <div
                className="h-full bg-ink transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <ul className="divide-y divide-line border-y border-line">
            {cart.map((item) => {
              const key = lineKey(item);
              return (
                <li key={key} className="flex gap-4 py-6 sm:gap-6">
                  <Link
                    href={`/product/${item.slug}`}
                    className="relative aspect-[3/4] w-24 shrink-0 overflow-hidden bg-paper-2 sm:w-28"
                  >
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                    ) : null}
                  </Link>

                  <div className="flex flex-1 flex-col">
                    <div className="flex justify-between gap-3">
                      <div>
                        <Link
                          href={`/product/${item.slug}`}
                          className="text-[0.95rem] hover:opacity-70"
                        >
                          {item.title}
                        </Link>
                        <p className="mt-1.5 text-[0.76rem] uppercase tracking-[0.12em] text-muted">
                          {[item.size, item.color].filter(Boolean).join(" · ") ||
                            "One size"}
                        </p>
                      </div>
                      <p className="whitespace-nowrap text-[0.95rem]">
                        {formatPrice(item.price * item.qty)}
                      </p>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-4">
                      <div className="inline-flex items-center border border-line">
                        <button
                          onClick={() => updateQty(key, item.qty - 1)}
                          className="px-3 py-1.5 transition-colors hover:bg-paper-2"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="w-9 text-center text-[0.85rem]">
                          {item.qty}
                        </span>
                        <button
                          onClick={() => updateQty(key, item.qty + 1)}
                          className="px-3 py-1.5 transition-colors hover:bg-paper-2"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(key)}
                        className="flex items-center gap-1.5 text-[0.76rem] text-muted transition-colors hover:text-ink"
                      >
                        <TrashIcon className="h-4 w-4" />
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <Link
            href="/shop"
            className="link-underline mt-7 inline-block text-[0.75rem] uppercase tracking-[0.16em]"
          >
            ← Continue shopping
          </Link>
        </div>

        {/* summary */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="border border-line bg-white p-6">
            <h2 className="font-display text-2xl">Order summary</h2>

            <dl className="mt-6 space-y-3 text-[0.88rem]">
              <Row label="Subtotal" value={formatPrice(cartSubtotal)} />
              <Row
                label="Shipping"
                value={shipping === 0 ? "Free" : formatPrice(shipping)}
              />
              <Row label="Estimated tax" value="Included" muted />
            </dl>

            <div className="mt-5 flex items-baseline justify-between border-t border-line pt-5">
              <span className="text-[0.78rem] uppercase tracking-[0.16em]">
                Total
              </span>
              <span className="text-xl">{formatPrice(total)}</span>
            </div>

            <Link href="/checkout" className="btn btn-primary mt-6 w-full">
              Proceed to checkout
              <ArrowRight className="h-4 w-4" />
            </Link>

            <p className="mt-4 text-center text-[0.72rem] text-muted">
              Secure checkout · COD, UPI & cards accepted
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value, muted }) {
  return (
    <div className="flex justify-between">
      <dt className={muted ? "text-muted" : ""}>{label}</dt>
      <dd className={muted ? "text-muted" : ""}>{value}</dd>
    </div>
  );
}
