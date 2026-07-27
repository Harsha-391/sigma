"use client";

import { useCallback, useEffect, useState } from "react";
import { formatPrice } from "@/lib/utils";
import { ORDER_STATUSES } from "@/lib/constants";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [openId, setOpenId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/orders?status=${filter}`, {
      cache: "no-store",
    });
    const data = await res.json();
    setOrders(data.orders || []);
    setLoading(false);
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  async function updateStatus(id, status) {
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const { order } = await res.json();
      setOrders((prev) => prev.map((o) => (o._id === id ? order : o)));
    }
  }

  const revenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="mx-auto max-w-6xl">
      <header>
        <p className="eyebrow">Operations</p>
        <h1 className="font-display mt-2 text-4xl">Orders</h1>
        <p className="mt-2 text-[0.85rem] text-muted">
          {loading
            ? "Loading…"
            : `${orders.length} orders · ${formatPrice(revenue)} in value`}
        </p>
      </header>

      <div className="no-scrollbar mt-7 flex gap-2 overflow-x-auto">
        {["all", ...ORDER_STATUSES].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`shrink-0 px-4 py-2 text-[0.72rem] uppercase tracking-[0.14em] transition-colors ${
              filter === s ? "bg-ink text-white" : "border border-line hover:border-ink"
            }`}
          >
            {s === "all" ? "All" : s}
          </button>
        ))}
      </div>

      <div className="mt-6 border border-line bg-white">
        {loading ? (
          <div className="space-y-3 p-5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="skeleton h-16 w-full" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <p className="px-5 py-16 text-center text-[0.88rem] text-muted">
            No orders in this view yet.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {orders.map((o) => {
              const open = openId === o._id;
              return (
                <li key={o._id}>
                  <div className="flex flex-wrap items-center gap-3 px-5 py-4">
                    <button
                      onClick={() => setOpenId(open ? null : o._id)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="text-[0.88rem]">{o.orderNumber}</p>
                      <p className="mt-0.5 truncate text-[0.76rem] text-muted">
                        {o.shippingAddress?.fullName} · {o.email} ·{" "}
                        {new Date(o.createdAt).toLocaleDateString("en-IN")}
                      </p>
                    </button>

                    <span className="text-[0.88rem]">{formatPrice(o.total)}</span>

                    <select
                      value={o.status}
                      onChange={(e) => updateStatus(o._id, e.target.value)}
                      className="border border-line bg-white px-3 py-1.5 text-[0.75rem] outline-none focus:border-ink"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  {open && (
                    <div className="grid gap-6 border-t border-line bg-paper-2/40 px-5 py-5 sm:grid-cols-2">
                      <div>
                        <p className="text-[0.7rem] uppercase tracking-[0.14em] text-muted">
                          Items
                        </p>
                        <ul className="mt-3 space-y-2 text-[0.84rem]">
                          {o.items.map((it, i) => (
                            <li key={i} className="flex justify-between gap-3">
                              <span className="min-w-0 truncate">
                                {it.title}
                                {it.size ? ` · ${it.size}` : ""} × {it.qty}
                              </span>
                              <span className="shrink-0">
                                {formatPrice(it.price * it.qty)}
                              </span>
                            </li>
                          ))}
                        </ul>
                        <p className="mt-3 border-t border-line pt-3 text-[0.84rem]">
                          Payment: {o.paymentMethod} · {o.paymentStatus}
                        </p>
                      </div>

                      <div>
                        <p className="text-[0.7rem] uppercase tracking-[0.14em] text-muted">
                          Ship to
                        </p>
                        <address className="mt-3 space-y-1 text-[0.84rem] not-italic text-ink-soft">
                          <p>{o.shippingAddress?.fullName}</p>
                          <p>{o.shippingAddress?.phone}</p>
                          <p>
                            {o.shippingAddress?.line1}
                            {o.shippingAddress?.line2
                              ? `, ${o.shippingAddress.line2}`
                              : ""}
                          </p>
                          <p>
                            {o.shippingAddress?.city}, {o.shippingAddress?.state}{" "}
                            {o.shippingAddress?.pincode}
                          </p>
                        </address>
                        {o.notes && (
                          <p className="mt-3 text-[0.82rem] text-muted">
                            Note: {o.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
