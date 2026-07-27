"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { formatPrice } from "@/lib/utils";
import { BoxIcon } from "@/components/icons";

const STEPS = ["Pending", "Confirmed", "Shipped", "Delivered"];

export default function OrdersPage() {
  const { user } = useStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/orders", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((d) => !cancelled && setOrders(d.orders || []))
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!loading && !user) {
    return (
      <Centered
        title="Sign in to see your orders"
        copy="Your order history, tracking and invoices live in your Sigma account."
      >
        <Link href="/login?next=/orders" className="btn btn-primary mt-8">
          Sign in
        </Link>
      </Centered>
    );
  }

  return (
    <div className="mx-auto max-w-[1100px] px-5 pb-16 pt-10 sm:px-6 lg:px-10">
      <header className="border-b border-line pb-7">
        <p className="eyebrow">Your account</p>
        <h1 className="font-display mt-3 text-5xl">My orders</h1>
        <p className="mt-2 text-[0.88rem] text-muted">
          {loading ? "Loading…" : `${orders.length} order${orders.length === 1 ? "" : "s"} placed`}
        </p>
      </header>

      {loading ? (
        <div className="mt-8 space-y-4">
          {[0, 1].map((i) => (
            <div key={i} className="skeleton h-44 w-full" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <Centered
          title="No orders yet"
          copy="When you place your first order it will show up here with live status."
        >
          <Link href="/shop" className="btn btn-primary mt-8">
            Start shopping
          </Link>
        </Centered>
      ) : (
        <ul className="mt-8 space-y-5">
          {orders.map((order) => (
            <OrderCard key={order._id} order={order} />
          ))}
        </ul>
      )}
    </div>
  );
}

function OrderCard({ order }) {
  const stepIndex = STEPS.indexOf(order.status);
  const cancelled = order.status === "Cancelled";

  return (
    <li className="border border-line bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <p className="text-[0.7rem] uppercase tracking-[0.16em] text-muted">
            Order {order.orderNumber}
          </p>
          <p className="mt-1 text-[0.82rem] text-muted">
            Placed{" "}
            {new Date(order.createdAt).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}{" "}
            · {order.paymentMethod}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-[0.95rem]">{formatPrice(order.total)}</span>
          <span
            className={`px-3 py-1 text-[0.66rem] uppercase tracking-[0.14em] ${
              cancelled
                ? "bg-red-50 text-red-700"
                : order.status === "Delivered"
                  ? "bg-green-50 text-green-700"
                  : "bg-paper-2 text-ink"
            }`}
          >
            {order.status}
          </span>
        </div>
      </div>

      <div className="flex gap-3 overflow-x-auto px-5 py-5">
        {order.items.map((item, i) => (
          <Link
            key={i}
            href={`/product/${item.slug}`}
            className="flex w-56 shrink-0 gap-3"
          >
            <div className="relative aspect-[3/4] w-14 shrink-0 overflow-hidden bg-paper-2">
              {item.image && (
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              )}
            </div>
            <div className="text-[0.82rem]">
              <p className="leading-snug">{item.title}</p>
              <p className="mt-1 text-muted">
                {[item.size, item.color].filter(Boolean).join(" · ")} × {item.qty}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {!cancelled && (
        <div className="px-5 pb-5">
          <div className="flex items-center">
            {STEPS.map((s, i) => (
              <div key={s} className="flex flex-1 items-center last:flex-none">
                <div className="flex flex-col items-center">
                  <span
                    className={`grid h-6 w-6 place-items-center rounded-full text-[0.6rem] ${
                      i <= stepIndex ? "bg-ink text-white" : "bg-paper-2 text-muted"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className="mt-1.5 hidden text-[0.62rem] uppercase tracking-[0.1em] text-muted sm:block">
                    {s}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div
                    className={`mx-1 h-px flex-1 ${
                      i < stepIndex ? "bg-ink" : "bg-line"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-4">
        <p className="text-[0.78rem] text-muted">
          Delivering to {order.shippingAddress?.city},{" "}
          {order.shippingAddress?.state} — {order.shippingAddress?.pincode}
        </p>
        <Link
          href={`/orders/${order._id}`}
          className="link-underline text-[0.72rem] uppercase tracking-[0.16em]"
        >
          View details
        </Link>
      </div>
    </li>
  );
}

function Centered({ title, copy, children }) {
  return (
    <div className="flex min-h-[55vh] flex-col items-center justify-center px-6 text-center">
      <BoxIcon className="h-10 w-10 text-muted" />
      <h2 className="font-display mt-6 text-4xl">{title}</h2>
      <p className="mt-3 max-w-sm text-[0.9rem] text-muted">{copy}</p>
      {children}
    </div>
  );
}
