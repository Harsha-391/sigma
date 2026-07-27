"use client";

import Link from "next/link";
import { useState } from "react";
import { Monogram } from "./Logo";
import Reveal from "./Reveal";
import { CATEGORIES, COMPANY_DETAILS } from "@/lib/constants";
import { ArrowRight, RefreshIcon, ShieldIcon, TruckIcon } from "./icons";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { label: "New Arrivals", href: "/shop?sort=new" },
      { label: "Best Sellers", href: "/shop?sort=best" },
      ...CATEGORIES.map((c) => ({
        label: c.name,
        href: `/shop?category=${c.slug}`,
      })),
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign In", href: "/login" },
      { label: "Create Account", href: "/register" },
      { label: "My Orders", href: "/orders" },
      { label: "Wishlist", href: "/wishlist" },
      { label: "Bag", href: "/cart" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Shipping & Delivery", href: "/shop" },
      { label: "Returns & Exchange", href: "/shop" },
      { label: "Size Guide", href: "/shop" },
      { label: "Contact Us", href: "/contact" },
      { label: "Admin Panel", href: "/admin/login" },
    ],
  },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  return (
    <footer className="mt-24 bg-ink text-paper">
      {/* service strip */}
      <div className="border-b border-white/10">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 divide-y divide-white/10 px-6 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:px-10">
          {[
            { Icon: TruckIcon, title: "Free shipping", copy: "On all orders above ₹2,999" },
            { Icon: RefreshIcon, title: "15-day returns", copy: "Easy, no-questions exchange" },
            { Icon: ShieldIcon, title: "Secure checkout", copy: "Protected payments, always" },
          ].map(({ Icon, title, copy }) => (
            <div key={title} className="flex items-center gap-4 px-2 py-7 sm:justify-center">
              <Icon className="h-6 w-6 opacity-80" />
              <div>
                <p className="text-[0.78rem] uppercase tracking-[0.16em]">{title}</p>
                <p className="mt-1 text-[0.78rem] text-white/50">{copy}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-6 py-16 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          {/* brand + newsletter + registered address */}
          <Reveal>
            <div className="flex items-center gap-3">
              <Monogram size={44} invert />
              <div>
                <p
                  className="font-display text-2xl"
                  style={{ letterSpacing: "0.22em" }}
                >
                  SIGMA
                </p>
                <p
                  className="mt-1 text-[0.55rem] text-white/50"
                  style={{ letterSpacing: "0.24em" }}
                >
                  DIGI COMMERCE PVT LTD
                </p>
              </div>
            </div>

            <p className="mt-6 max-w-sm text-[0.92rem] leading-relaxed text-white/55">
              Considered clothing for a modern wardrobe — made in small runs,
              with fabric and fit that outlast the season.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (email.trim()) setDone(true);
              }}
              className="mt-8 max-w-sm"
            >
              <label className="mb-3 block text-[0.68rem] uppercase tracking-[0.24em] text-white/45">
                Join the list
              </label>
              {done ? (
                <p className="text-[0.88rem] text-sand">
                  You&apos;re on the list — welcome to Sigma.
                </p>
              ) : (
                <div className="flex items-center gap-3 border-b border-white/25 pb-2 transition-colors focus-within:border-white">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    className="w-full bg-transparent text-[0.9rem] outline-none placeholder:text-white/35"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe"
                    className="shrink-0 p-1 transition-transform hover:translate-x-1"
                  >
                    <ArrowRight className="h-5 w-5" />
                  </button>
                </div>
              )}
            </form>

            {/* Address Proof & Registered Office */}
            <div className="mt-8 border-t border-white/10 pt-6 text-[0.82rem] leading-relaxed text-white/60">
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-white/40">
                Registered Office & Address Proof
              </p>
              <p className="mt-1.5 font-medium text-white/90">{COMPANY_DETAILS.name}</p>
              <p>{COMPANY_DETAILS.address.line1}, {COMPANY_DETAILS.address.line2}</p>
              <p>{COMPANY_DETAILS.address.area}, {COMPANY_DETAILS.address.city} - {COMPANY_DETAILS.address.pincode}</p>
              <p className="mt-2 text-white/45">
                Contact: <a href={`mailto:${COMPANY_DETAILS.email}`} className="text-white/70 hover:text-white transition-colors">{COMPANY_DETAILS.email}</a>
              </p>
            </div>
          </Reveal>

          {/* link columns */}
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {COLUMNS.map((col, i) => (
              <Reveal key={col.title} delay={i * 80}>
                <p className="text-[0.68rem] uppercase tracking-[0.24em] text-white/45">
                  {col.title}
                </p>
                <ul className="mt-5 space-y-3">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link
                        href={l.href}
                        className="text-[0.88rem] text-white/70 transition-colors hover:text-white"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-7 text-[0.75rem] text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {COMPANY_DETAILS.name}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms & Conditions</Link>
            <Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link>
            <span>Visa · Mastercard · UPI · COD</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
