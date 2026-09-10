"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { formatPrice } from "@/lib/utils";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "@/lib/constants";
import { CheckIcon, ShieldIcon } from "@/components/icons";

const PAYMENTS = [
  { id: "COD", label: "Cash on delivery", copy: "Pay the courier when it arrives" },
  { id: "UPI", label: "UPI", copy: "GPay, PhonePe, Paytm & more" },
  { id: "CARD", label: "Card", copy: "Visa, Mastercard, RuPay" },
];

const EMPTY_ADDRESS = {
  fullName: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  pincode: "",
  country: "India",
};

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, cartSubtotal, clearCart, user, ready, toast } = useStore();

  const [address, setAddress] = useState(EMPTY_ADDRESS);
  const [payment, setPayment] = useState("COD");
  const [notes, setNotes] = useState("");
  const [saveAddress, setSaveAddress] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const [pincodeStatus, setPincodeStatus] = useState("idle"); // idle | loading | done | error
  const [pincodeMsg, setPincodeMsg] = useState("");

  // Prefill from the customer's saved profile.
  useEffect(() => {
    if (!user) return;
    const saved = user.addresses?.[0];
    setAddress((prev) => ({
      ...prev,
      ...(saved || {}),
      fullName: saved?.fullName || user.name || "",
      phone: saved?.phone || user.phone || "",
    }));
  }, [user]);

  const shipping =
    cartSubtotal >= FREE_SHIPPING_THRESHOLD || cartSubtotal === 0
      ? 0
      : SHIPPING_FEE;
  const total = cartSubtotal + shipping;

  function set(field, value) {
    setAddress((a) => ({ ...a, [field]: value }));
  }

  // Auto-fetch city & state as soon as a valid 6-digit pincode is entered.
  useEffect(() => {
    const pincode = address.pincode.trim();
    if (!/^\d{6}$/.test(pincode)) {
      setPincodeStatus("idle");
      setPincodeMsg("");
      return;
    }

    let cancelled = false;
    setPincodeStatus("loading");
    setPincodeMsg("");

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/pincode/${pincode}`);
        const data = await res.json();
        if (cancelled) return;

        if (!res.ok) {
          setPincodeStatus("error");
          setPincodeMsg(data.error || "Couldn't find that pincode.");
          return;
        }

        setAddress((a) => ({
          ...a,
          city: data.city || a.city,
          state: data.state || a.state,
          country: data.country || a.country,
        }));
        setPincodeStatus("done");
        setPincodeMsg(`${data.city}, ${data.state}`);
      } catch {
        if (!cancelled) {
          setPincodeStatus("error");
          setPincodeMsg("Couldn't reach the pincode lookup. Enter city/state manually.");
        }
      }
    }, 450); // debounce while typing

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [address.pincode]);

  async function placeOrder(e) {
    e.preventDefault();
    setError("");

    if (!user) {
      router.push("/login?next=/checkout");
      return;
    }
    if (!/^\d{6}$/.test(address.pincode.trim())) {
      setError("Enter a valid 6-digit pincode.");
      return;
    }
    if (!/^\d{10}$/.test(address.phone.replace(/\D/g, "").slice(-10))) {
      setError("Enter a valid 10-digit phone number.");
      return;
    }

    setPlacing(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((i) => ({
            productId: i.productId,
            qty: i.qty,
            size: i.size,
            color: i.color,
          })),
          shippingAddress: address,
          paymentMethod: payment,
          notes,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Could not place the order.");
        setPlacing(false);
        return;
      }

      if (saveAddress) {
        fetch("/api/auth/me", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ addresses: [address] }),
        }).catch(() => {});
      }

      clearCart();
      toast("Order placed — thank you!");
      router.push(`/orders/${data.order._id}?new=1`);
    } catch {
      setError("Network error. Please try again.");
      setPlacing(false);
    }
  }

  if (ready && cart.length === 0) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-6 text-center">
        <h1 className="font-display text-4xl">Your bag is empty</h1>
        <p className="mt-3 text-[0.92rem] text-muted">
          Add a few pieces before heading to checkout.
        </p>
        <Link href="/shop" className="btn btn-primary mt-8">
          Shop the collection
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-16 pt-10 sm:px-6 lg:px-10">
      <header className="border-b border-line pb-7">
        <p className="eyebrow">Step 2 of 2</p>
        <h1 className="font-display mt-3 text-5xl">Checkout</h1>
      </header>

      {!user && ready && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border border-ink bg-white px-5 py-4">
          <p className="text-[0.9rem]">
            Sign in to place your order and keep track of it.
          </p>
          <div className="flex gap-3">
            <Link href="/login?next=/checkout" className="btn btn-primary py-2.5">
              Sign in
            </Link>
            <Link href="/register?next=/checkout" className="btn btn-outline py-2.5">
              Create account
            </Link>
          </div>
        </div>
      )}

      <form
        onSubmit={placeOrder}
        className="mt-8 grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-14"
      >
        <div>
          {/* address */}
          <section>
            <h2 className="font-display text-2xl">Delivery address</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Field
                label="Full name"
                value={address.fullName}
                onChange={(v) => set("fullName", v)}
                required
              />
              <Field
                label="Phone"
                value={address.phone}
                onChange={(v) => set("phone", v.replace(/\D/g, "").slice(0, 10))}
                type="tel"
                inputMode="numeric"
                placeholder="10-digit mobile number"
                maxLength={10}
                error={
                  address.phone && !/^\d{10}$/.test(address.phone)
                    ? "Enter a valid 10-digit mobile number."
                    : ""
                }
                required
              />
              <div className="sm:col-span-2">
                <Field
                  label="Address line 1"
                  value={address.line1}
                  onChange={(v) => set("line1", v)}
                  placeholder="House / flat, street"
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <Field
                  label="Address line 2 (optional)"
                  value={address.line2}
                  onChange={(v) => set("line2", v)}
                  placeholder="Landmark, area"
                />
              </div>
              <Field
                label="Pincode"
                value={address.pincode}
                onChange={(v) => set("pincode", v.replace(/\D/g, "").slice(0, 6))}
                inputMode="numeric"
                maxLength={6}
                placeholder="6-digit pincode"
                hint={pincodeStatus === "loading" ? "Looking up city & state…" : ""}
                success={pincodeStatus === "done" ? pincodeMsg : ""}
                error={pincodeStatus === "error" ? pincodeMsg : ""}
                required
              />
              <Field
                label="City"
                value={address.city}
                onChange={(v) => set("city", v)}
                placeholder={pincodeStatus === "loading" ? "Fetching…" : "Auto-filled from pincode"}
                required
              />
              <Field
                label="State"
                value={address.state}
                onChange={(v) => set("state", v)}
                placeholder={pincodeStatus === "loading" ? "Fetching…" : "Auto-filled from pincode"}
                required
              />
              <Field label="Country" value={address.country} onChange={() => {}} disabled />
            </div>

            <label className="mt-5 flex items-center gap-2.5 text-[0.85rem] text-muted">
              <input
                type="checkbox"
                checked={saveAddress}
                onChange={(e) => setSaveAddress(e.target.checked)}
                className="h-4 w-4 accent-black"
              />
              Save this address to my account
            </label>
          </section>

          {/* payment */}
          <section className="mt-12">
            <h2 className="font-display text-2xl">Payment method</h2>
            <div className="mt-6 space-y-3">
              {PAYMENTS.map((p) => (
                <label
                  key={p.id}
                  className={`flex cursor-pointer items-center gap-4 border p-4 transition-colors ${
                    payment === p.id ? "border-ink bg-white" : "border-line"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={payment === p.id}
                    onChange={() => setPayment(p.id)}
                    className="h-4 w-4 accent-black"
                  />
                  <span className="flex-1">
                    <span className="block text-[0.92rem]">{p.label}</span>
                    <span className="mt-0.5 block text-[0.78rem] text-muted">
                      {p.copy}
                    </span>
                  </span>
                  {payment === p.id && <CheckIcon className="h-5 w-5" />}
                </label>
              ))}
            </div>

            {payment !== "COD" && (
              <p className="mt-4 flex items-start gap-2 border border-line bg-white p-4 text-[0.8rem] text-muted">
                <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0" />
                This storefront runs a demo payment flow — no gateway keys are
                configured, so {payment} orders are marked paid instantly. Plug
                in Razorpay or Stripe to take live payments.
              </p>
            )}

            <div className="mt-6">
              <label className="label">Order notes (optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Delivery instructions, gift note…"
                className="field resize-none"
              />
            </div>
          </section>
        </div>

        {/* summary */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="border border-line bg-white p-6">
            <h2 className="font-display text-2xl">Your order</h2>

            <ul className="mt-6 max-h-72 space-y-4 overflow-y-auto pr-1">
              {cart.map((item, i) => (
                <li key={i} className="flex gap-3">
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
                  <div className="flex-1 text-[0.82rem]">
                    <p className="leading-snug">{item.title}</p>
                    <p className="mt-1 text-muted">
                      {[item.size, item.color].filter(Boolean).join(" · ")} ×{" "}
                      {item.qty}
                    </p>
                  </div>
                  <p className="text-[0.82rem]">
                    {formatPrice(item.price * item.qty)}
                  </p>
                </li>
              ))}
            </ul>

            <dl className="mt-6 space-y-3 border-t border-line pt-5 text-[0.88rem]">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd>{formatPrice(cartSubtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Shipping</dt>
                <dd>{shipping === 0 ? "Free" : formatPrice(shipping)}</dd>
              </div>
            </dl>

            <div className="mt-5 flex items-baseline justify-between border-t border-line pt-5">
              <span className="text-[0.78rem] uppercase tracking-[0.16em]">
                Total
              </span>
              <span className="text-xl">{formatPrice(total)}</span>
            </div>

            {error && (
              <p className="mt-4 border border-red-200 bg-red-50 p-3 text-[0.82rem] text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={placing}
              className="btn btn-primary mt-6 w-full"
            >
              {placing ? "Placing order…" : `Place order · ${formatPrice(total)}`}
            </button>

            <p className="mt-4 text-center text-[0.72rem] text-muted">
              By placing this order you agree to our terms and return policy.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}

function Field({ label, value, onChange, hint, success, error, ...props }) {
  return (
    <div>
      <label className="label">{label}</label>
      <input
        className={`field ${error ? "border-red-400" : ""}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        {...props}
      />
      {error ? (
        <p className="mt-1.5 text-[0.74rem] text-red-600">{error}</p>
      ) : success ? (
        <p className="mt-1.5 text-[0.74rem] text-emerald-700">✓ {success}</p>
      ) : hint ? (
        <p className="mt-1.5 text-[0.74rem] text-muted">{hint}</p>
      ) : null}
    </div>
  );
}
