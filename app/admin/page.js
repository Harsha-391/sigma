"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/utils";
import { BoxIcon, ChartIcon, PlusIcon, UploadIcon, UserIcon } from "@/components/icons";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch("/api/admin/stats", { cache: "no-store" })
      .then((r) => r.json())
      .then(setStats)
      .catch(() => setStats({}));
  }, []);

  const cards = [
    { label: "Revenue", value: formatPrice(stats?.revenue || 0), Icon: ChartIcon },
    { label: "Orders", value: stats?.orderCount ?? "—", Icon: BoxIcon },
    { label: "Products", value: stats?.productCount ?? "—", Icon: BoxIcon },
    { label: "Customers", value: stats?.userCount ?? "—", Icon: UserIcon },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Overview</p>
          <h1 className="font-display mt-2 text-4xl">Dashboard</h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/products/new" className="btn btn-primary py-3">
            <PlusIcon className="h-4 w-4" />
            Add product
          </Link>
          <Link href="/admin/bulk-upload" className="btn btn-outline py-3">
            <UploadIcon className="h-4 w-4" />
            Bulk upload
          </Link>
        </div>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, Icon }) => (
          <div key={label} className="border border-line bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-[0.7rem] uppercase tracking-[0.16em] text-muted">
                {label}
              </p>
              <Icon className="h-4 w-4 text-muted" />
            </div>
            <p className="font-display mt-3 text-3xl">
              {stats ? value : <span className="skeleton block h-8 w-24" />}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <section className="border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="text-[0.8rem] uppercase tracking-[0.16em]">
              Recent orders
            </h2>
            <Link
              href="/admin/orders"
              className="text-[0.72rem] uppercase tracking-[0.14em] text-muted hover:text-ink"
            >
              View all
            </Link>
          </div>

          {!stats ? (
            <div className="space-y-3 p-5">
              {[0, 1, 2].map((i) => (
                <div key={i} className="skeleton h-12 w-full" />
              ))}
            </div>
          ) : stats.recentOrders?.length ? (
            <ul className="divide-y divide-line">
              {stats.recentOrders.map((o) => (
                <li
                  key={o._id}
                  className="flex items-center justify-between gap-4 px-5 py-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[0.85rem]">{o.orderNumber}</p>
                    <p className="mt-0.5 truncate text-[0.75rem] text-muted">
                      {o.email} · {o.items?.length} item
                      {o.items?.length === 1 ? "" : "s"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[0.85rem]">{formatPrice(o.total)}</p>
                    <p className="mt-0.5 text-[0.7rem] uppercase tracking-[0.12em] text-muted">
                      {o.status}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-10 text-center text-[0.85rem] text-muted">
              No orders yet.
            </p>
          )}
        </section>

        <section className="border border-line bg-white">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-[0.8rem] uppercase tracking-[0.16em]">
              Low stock
            </h2>
          </div>
          {stats?.lowStock?.length ? (
            <ul className="divide-y divide-line">
              {stats.lowStock.map((p) => (
                <li key={p._id} className="flex justify-between gap-3 px-5 py-4">
                  <Link
                    href={`/product/${p.slug}`}
                    className="truncate text-[0.85rem] hover:opacity-70"
                  >
                    {p.title}
                  </Link>
                  <span
                    className={`shrink-0 text-[0.8rem] ${
                      p.stock <= 0 ? "text-red-700" : "text-muted"
                    }`}
                  >
                    {p.stock} left
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-10 text-center text-[0.85rem] text-muted">
              {stats ? "Stock levels look healthy." : "Loading…"}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
