"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Monogram } from "../Logo";
import {
  BoxIcon,
  ChartIcon,
  CloseIcon,
  MenuIcon,
  PlusIcon,
  UploadIcon,
} from "../icons";

const NAV = [
  { href: "/admin", label: "Dashboard", Icon: ChartIcon, exact: true },
  { href: "/admin/products", label: "Products", Icon: BoxIcon },
  { href: "/admin/products/new", label: "Add product", Icon: PlusIcon },
  { href: "/admin/bulk-upload", label: "Bulk upload", Icon: UploadIcon },
  { href: "/admin/orders", label: "Orders", Icon: BoxIcon },
];

export default function AdminShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  // The login screen renders standalone.
  if (pathname === "/admin/login") {
    return <div className="min-h-screen bg-paper">{children}</div>;
  }

  async function signOut() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-paper lg:flex">
      {/* mobile top bar */}
      <div className="flex items-center justify-between border-b border-line bg-ink px-4 py-3 text-paper lg:hidden">
        <div className="flex items-center gap-2.5">
          <Monogram size={26} invert />
          <span className="text-[0.75rem] uppercase tracking-[0.2em]">
            Sigma Admin
          </span>
        </div>
        <button onClick={() => setOpen(true)} aria-label="Open admin menu">
          <MenuIcon className="h-6 w-6" />
        </button>
      </div>

      {/* sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-ink text-paper transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-6 py-6">
          <Link href="/admin" className="flex items-center gap-3">
            <Monogram size={34} invert />
            <span>
              <span
                className="font-display block text-xl leading-none"
                style={{ letterSpacing: "0.2em" }}
              >
                SIGMA
              </span>
              <span className="mt-1 block text-[0.55rem] tracking-[0.22em] text-white/45">
                ADMIN PANEL
              </span>
            </span>
          </Link>
          <button
            onClick={() => setOpen(false)}
            aria-label="Close admin menu"
            className="lg:hidden"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV.map(({ href, label, Icon, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 text-[0.85rem] transition-colors ${
                  active
                    ? "bg-white/10 text-white"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-white/10 px-6 py-5 text-[0.8rem]">
          <Link
            href="/"
            className="block text-white/60 transition-colors hover:text-white"
          >
            ← View storefront
          </Link>
          <button
            onClick={signOut}
            className="block text-white/60 transition-colors hover:text-white"
          >
            Sign out
          </button>
        </div>
      </aside>

      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-ink/40 lg:hidden"
        />
      )}

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-10">{children}</main>
    </div>
  );
}
