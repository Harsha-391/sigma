"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Logo from "./Logo";
import { useStore } from "./StoreProvider";
import { CATEGORIES } from "@/lib/constants";
import {
  BagIcon,
  CloseIcon,
  HeartIcon,
  MenuIcon,
  SearchIcon,
  UserIcon,
} from "./icons";

const LINKS = [
  { href: "/shop", label: "Shop All" },
  ...CATEGORIES.map((c) => ({ href: `/shop?category=${c.slug}`, label: c.name })),
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount, wishlist, user, logout } = useStore();

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef(null);

  const onHome = pathname === "/";
  const transparent = onHome && !scrolled && !menuOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the overlays on navigation.
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  // Lock the page behind the mobile drawer.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    if (searchOpen) setTimeout(() => searchRef.current?.focus(), 60);
  }, [searchOpen]);

  function submitSearch(e) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    setSearchOpen(false);
    setQuery("");
    router.push(`/shop?q=${encodeURIComponent(q)}`);
  }

  return (
    <>
      {/* announcement */}
      <div className="relative z-[60] overflow-hidden bg-ink py-2 text-white">
        <div className="flex w-max animate-marquee whitespace-nowrap">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0">
              {[
                "Complimentary shipping over ₹2,999",
                "New season — Autumn Edit is live",
                "Easy 15-day returns",
                "Crafted in limited runs",
              ].map((text) => (
                <span
                  key={text + dup}
                  className="mx-8 text-[0.62rem] uppercase tracking-[0.28em] opacity-90"
                >
                  {text}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <header
        className={`sticky top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-500 ${
          transparent
            ? "bg-transparent"
            : "border-b border-line/70 bg-paper/85 shadow-[0_1px_20px_rgba(0,0,0,0.03)] backdrop-blur-xl"
        }`}
      >
        <nav className="mx-auto flex h-[68px] max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          {/* left */}
          <div className="flex flex-1 items-center gap-1">
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="-ml-2 p-2 lg:hidden"
            >
              <MenuIcon className="h-[22px] w-[22px]" />
            </button>

            <div className="hidden items-center gap-7 lg:flex">
              {LINKS.map((l) => (
                <Link
                  key={l.label}
                  href={l.href}
                  className="link-underline text-[0.72rem] uppercase tracking-[0.18em] text-ink-soft transition-colors hover:text-ink"
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </div>

          {/* center */}
          <Logo size={30} className="shrink-0" />

          {/* right */}
          <div className="flex flex-1 items-center justify-end gap-0.5 sm:gap-1">
            <button
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search"
              className="p-2 transition-opacity hover:opacity-60"
            >
              <SearchIcon className="h-[21px] w-[21px]" />
            </button>

            <div className="group relative hidden sm:block">
              <Link
                href={user ? "/account" : "/login"}
                aria-label="Account"
                className="block p-2 transition-opacity hover:opacity-60"
              >
                <UserIcon className="h-[21px] w-[21px]" />
              </Link>

              <div className="invisible absolute right-0 top-full w-52 translate-y-1 border border-line bg-white p-1.5 opacity-0 shadow-xl shadow-black/5 transition-all duration-300 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                {user ? (
                  <>
                    <p className="truncate px-3 py-2 text-[0.7rem] uppercase tracking-[0.14em] text-muted">
                      {user.name}
                    </p>
                    <MenuLink href="/account">My Account</MenuLink>
                    <MenuLink href="/orders">My Orders</MenuLink>
                    <MenuLink href="/wishlist">Wishlist</MenuLink>
                    <button
                      onClick={logout}
                      className="w-full px-3 py-2 text-left text-[0.8rem] text-muted transition-colors hover:bg-paper-2 hover:text-ink"
                    >
                      Sign out
                    </button>
                  </>
                ) : (
                  <>
                    <MenuLink href="/login">Sign in</MenuLink>
                    <MenuLink href="/register">Create account</MenuLink>
                    <MenuLink href="/orders">Track order</MenuLink>
                  </>
                )}
              </div>
            </div>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative p-2 transition-opacity hover:opacity-60"
            >
              <HeartIcon className="h-[21px] w-[21px]" />
              {wishlist.length > 0 && <Badge>{wishlist.length}</Badge>}
            </Link>

            <Link
              href="/cart"
              aria-label="Bag"
              className="relative p-2 transition-opacity hover:opacity-60"
            >
              <BagIcon className="h-[21px] w-[21px]" />
              {cartCount > 0 && <Badge>{cartCount}</Badge>}
            </Link>
          </div>
        </nav>

        {/* search bar */}
        <div
          className={`overflow-hidden border-line bg-paper/95 backdrop-blur-xl transition-[max-height,opacity] duration-500 ${
            searchOpen ? "max-h-24 border-t opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <form
            onSubmit={submitSearch}
            className="mx-auto flex max-w-[1400px] items-center gap-3 px-4 py-4 sm:px-6 lg:px-10"
          >
            <SearchIcon className="h-5 w-5 text-muted" />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for dresses, shirts, bags…"
              className="w-full bg-transparent text-[0.95rem] outline-none placeholder:text-muted/70"
            />
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="p-1 text-muted hover:text-ink"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </form>
        </div>
      </header>

      {/* mobile drawer */}
      <div
        className={`fixed inset-0 z-[70] lg:hidden ${
          menuOpen ? "" : "pointer-events-none"
        }`}
      >
        <div
          onClick={() => setMenuOpen(false)}
          className={`absolute inset-0 bg-ink/35 backdrop-blur-[2px] transition-opacity duration-400 ${
            menuOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          className={`absolute left-0 top-0 flex h-full w-[86%] max-w-sm flex-col bg-paper transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            menuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <Logo size={28} />
            <button
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className="p-2"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-6">
            <p className="eyebrow mb-4">Shop</p>
            <div className="flex flex-col">
              {LINKS.map((l, i) => (
                <Link
                  key={l.label}
                  href={l.href}
                  className="border-b border-line/70 py-4 font-display text-2xl transition-colors hover:text-muted"
                  style={{ transitionDelay: `${i * 20}ms` }}
                >
                  {l.label}
                </Link>
              ))}
            </div>

            <p className="eyebrow mb-4 mt-9">Account</p>
            <div className="flex flex-col gap-3 text-[0.9rem]">
              {user ? (
                <>
                  <Link href="/account">My Account</Link>
                  <Link href="/orders">My Orders</Link>
                  <Link href="/wishlist">Wishlist</Link>
                  <button onClick={logout} className="text-left text-muted">
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login">Sign in</Link>
                  <Link href="/register">Create account</Link>
                  <Link href="/orders">Track order</Link>
                </>
              )}
            </div>
          </div>

          <div className="border-t border-line px-5 py-5 text-[0.7rem] uppercase tracking-[0.2em] text-muted">
            Sigma Digi Commerce Pvt Ltd
          </div>
        </aside>
      </div>
    </>
  );
}

function Badge({ children }) {
  return (
    <span className="absolute right-0 top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-ink px-1 text-[0.6rem] font-medium text-white">
      {children}
    </span>
  );
}

function MenuLink({ href, children }) {
  return (
    <Link
      href={href}
      className="block px-3 py-2 text-[0.8rem] transition-colors hover:bg-paper-2"
    >
      {children}
    </Link>
  );
}
