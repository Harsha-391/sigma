"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/utils";
import { CheckIcon } from "./icons";

const STEPS = ["Pending", "Confirmed", "Shipped", "Delivered"];

export default function OrderDetail({ orderId, isNew }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/orders/${orderId}`, { cache: "no-store" })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || "Order not found.");
        return data;
      })
      .then((d) => !cancelled && setOrder(d.order))
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  async function cancelOrder() {
    if (!confirm("Cancel this order?")) return;
    setCancelling(true);
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "cancel" }),
    });
    const data = await res.json();
    if (res.ok) setOrder(data.order);
    else setError(data.error);
    setCancelling(false);
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-[900px] px-5 py-16 sm:px-6">
        <div className="skeleton h-10 w-64" />
        <div className="skeleton mt-6 h-80 w-full" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto flex min-h-[55vh] max-w-md flex-col items-center justify-center px-6 text-center">
        <h1 className="font-display text-4xl">Order not found</h1>
        <p className="mt-3 text-[0.9rem] text-muted">
          {error || "We couldn't find that order on your account."}
        </p>
        <Link href="/orders" className="btn btn-primary mt-8">
          Back to my orders
        </Link>
      </div>
    );
  }

  const stepIndex = STEPS.indexOf(order.status);
  const cancelled = order.status === "Cancelled";
  const canCancel = ["Pending", "Confirmed"].includes(order.status);

  return (
    <div className="mx-auto max-w-[900px] px-5 pb-16 pt-10 sm:px-6">
      {isNew && (
        <div className="animate-fade-up mb-8 flex items-start gap-4 border border-ink bg-white p-6">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-white">
            <CheckIcon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-2xl">Thank you — order confirmed</h2>
            <p className="mt-2 text-[0.88rem] text-muted">
              A confirmation has been sent to {order.email}. We&apos;ll notify
              you as soon as it ships.
            </p>
          </div>
        </div>
      )}

      <nav className="text-[0.72rem] uppercase tracking-[0.16em] text-muted">
        <Link href="/orders" className="hover:text-ink">
          My orders
        </Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{order.orderNumber}</span>
      </nav>

      <header className="mt-5 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-7">
        <div>
          <h1 className="font-display text-4xl">Order {order.orderNumber}</h1>
          <p className="mt-2 text-[0.85rem] text-muted">
            Placed{" "}
            {new Date(order.createdAt).toLocaleString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
        <span
          className={`px-3 py-1.5 text-[0.68rem] uppercase tracking-[0.14em] ${
            cancelled
              ? "bg-red-50 text-red-700"
              : order.status === "Delivered"
                ? "bg-green-50 text-green-700"
                : "bg-ink text-white"
          }`}
        >
          {order.status}
        </span>
      </header>

      {!cancelled && (
        <div className="mt-8 flex items-center">
          {STEPS.map((s, i) => (
            <div key={s} className="flex flex-1 items-center last:flex-none">
              <div className="flex flex-col items-center">
                <span
                  className={`grid h-8 w-8 place-items-center rounded-full text-[0.7rem] ${
                    i <= stepIndex ? "bg-ink text-white" : "bg-paper-2 text-muted"
                  }`}
                >
                  {i <= stepIndex ? <CheckIcon className="h-4 w-4" /> : i + 1}
                </span>
                <span className="mt-2 text-[0.64rem] uppercase tracking-[0.12em] text-muted">
                  {s}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  className={`mx-2 h-px flex-1 ${i < stepIndex ? "bg-ink" : "bg-line"}`}
                />
              )}
            </div>
          ))}
        </div>
      )}

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <h2 className="text-[0.75rem] uppercase tracking-[0.18em] text-muted">
            Items
          </h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {order.items.map((item, i) => (
              <li key={i} className="flex gap-4 py-5">
                <Link
                  href={`/product/${item.slug}`}
                  className="relative aspect-[3/4] w-20 shrink-0 overflow-hidden bg-paper-2"
                >
                  {item.image && (
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  )}
                </Link>
                <div className="flex flex-1 justify-between gap-3">
                  <div>
                    <Link
                      href={`/product/${item.slug}`}
                      className="text-[0.92rem] hover:opacity-70"
                    >
                      {item.title}
                    </Link>
                    <p className="mt-1.5 text-[0.78rem] text-muted">
                      {[item.size, item.color].filter(Boolean).join(" · ")} · Qty{" "}
                      {item.qty}
                    </p>
                  </div>
                  <p className="whitespace-nowrap text-[0.9rem]">
                    {formatPrice(item.price * item.qty)}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          {canCancel && (
            <button
              onClick={cancelOrder}
              disabled={cancelling}
              className="mt-6 text-[0.78rem] text-red-700 underline underline-offset-4 disabled:opacity-50"
            >
              {cancelling ? "Cancelling…" : "Cancel this order"}
            </button>
          )}
        </section>

        <aside className="space-y-6">
          <div className="border border-line bg-white p-5">
            <h2 className="text-[0.75rem] uppercase tracking-[0.18em] text-muted">
              Summary
            </h2>
            <dl className="mt-4 space-y-2.5 text-[0.87rem]">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd>{formatPrice(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Shipping</dt>
                <dd>{order.shipping === 0 ? "Free" : formatPrice(order.shipping)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-[1rem]">
                <dt>Total</dt>
                <dd>{formatPrice(order.total)}</dd>
              </div>
            </dl>
            <p className="mt-4 text-[0.78rem] text-muted">
              {order.paymentMethod} · {order.paymentStatus}
            </p>
          </div>

          <div className="border border-line bg-white p-5">
            <h2 className="text-[0.75rem] uppercase tracking-[0.18em] text-muted">
              Delivery address
            </h2>
            <address className="mt-4 space-y-1 text-[0.87rem] not-italic leading-relaxed">
              <p>{order.shippingAddress?.fullName}</p>
              <p className="text-muted">{order.shippingAddress?.phone}</p>
              <p className="text-muted">
                {order.shippingAddress?.line1}
                {order.shippingAddress?.line2
                  ? `, ${order.shippingAddress.line2}`
                  : ""}
              </p>
              <p className="text-muted">
                {order.shippingAddress?.city}, {order.shippingAddress?.state}{" "}
                {order.shippingAddress?.pincode}
              </p>
              <p className="text-muted">{order.shippingAddress?.country}</p>
            </address>
          </div>

          {order.notes && (
            <div className="border border-line bg-white p-5">
              <h2 className="text-[0.75rem] uppercase tracking-[0.18em] text-muted">
                Order notes
              </h2>
              <p className="mt-3 text-[0.87rem] text-muted">{order.notes}</p>
            </div>
          )}
        </aside>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/shop" className="btn btn-primary">
          Continue shopping
        </Link>
        <Link href="/orders" className="btn btn-outline">
          All orders
        </Link>
      </div>
    </div>
  );
}
