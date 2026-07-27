"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { BagIcon, BoxIcon, HeartIcon, UserIcon } from "@/components/icons";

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

export default function AccountPage() {
  const router = useRouter();
  const { user, refreshUser, logout, wishlist, cartCount } = useStore();

  const [profile, setProfile] = useState({ name: "", phone: "" });
  const [address, setAddress] = useState(EMPTY_ADDRESS);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState("");
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    (async () => {
      const u = await refreshUser();
      setChecked(true);
      if (u) {
        setProfile({ name: u.name || "", phone: u.phone || "" });
        setAddress({ ...EMPTY_ADDRESS, ...(u.addresses?.[0] || {}) });
      }
    })();
  }, [refreshUser]);

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setSaved("");

    const res = await fetch("/api/auth/me", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: profile.name,
        phone: profile.phone,
        addresses: address.line1 ? [address] : [],
      }),
    });

    setSaving(false);
    setSaved(res.ok ? "Changes saved" : "Could not save changes");
    await refreshUser();
    setTimeout(() => setSaved(""), 2500);
  }

  if (checked && !user) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-6 text-center">
        <UserIcon className="h-10 w-10 text-muted" />
        <h1 className="font-display mt-6 text-4xl">Sign in to Sigma</h1>
        <p className="mt-3 text-[0.9rem] text-muted">
          Manage your profile, addresses, orders and wishlist in one place.
        </p>
        <div className="mt-8 flex gap-3">
          <Link href="/login?next=/account" className="btn btn-primary">
            Sign in
          </Link>
          <Link href="/register?next=/account" className="btn btn-outline">
            Create account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1100px] px-5 pb-16 pt-10 sm:px-6 lg:px-10">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-7">
        <div>
          <p className="eyebrow">My account</p>
          <h1 className="font-display mt-3 text-5xl">
            Hello, {user?.name?.split(" ")[0] || "there"}
          </h1>
          <p className="mt-2 text-[0.88rem] text-muted">{user?.email}</p>
        </div>
        <button
          onClick={async () => {
            await logout();
            router.push("/");
          }}
          className="btn btn-outline py-2.5"
        >
          Sign out
        </button>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <StatLink href="/orders" Icon={BoxIcon} label="My orders" value="Track & manage" />
        <StatLink
          href="/wishlist"
          Icon={HeartIcon}
          label="Wishlist"
          value={`${wishlist.length} saved`}
        />
        <StatLink
          href="/cart"
          Icon={BagIcon}
          label="Shopping bag"
          value={`${cartCount} item${cartCount === 1 ? "" : "s"}`}
        />
      </div>

      <form onSubmit={save} className="mt-12 grid gap-10 lg:grid-cols-2">
        <section>
          <h2 className="font-display text-2xl">Profile</h2>
          <div className="mt-6 space-y-5">
            <div>
              <label className="label">Full name</label>
              <input
                className="field"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="field bg-paper-2" value={user?.email || ""} disabled />
            </div>
            <div>
              <label className="label">Phone</label>
              <input
                className="field"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                placeholder="10-digit mobile number"
              />
            </div>
          </div>
        </section>

        <section>
          <h2 className="font-display text-2xl">Default address</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label">Recipient name</label>
              <input
                className="field"
                value={address.fullName}
                onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Address</label>
              <input
                className="field"
                value={address.line1}
                onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                placeholder="House / flat, street"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Landmark (optional)</label>
              <input
                className="field"
                value={address.line2}
                onChange={(e) => setAddress({ ...address, line2: e.target.value })}
              />
            </div>
            <div>
              <label className="label">City</label>
              <input
                className="field"
                value={address.city}
                onChange={(e) => setAddress({ ...address, city: e.target.value })}
              />
            </div>
            <div>
              <label className="label">State</label>
              <input
                className="field"
                value={address.state}
                onChange={(e) => setAddress({ ...address, state: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Pincode</label>
              <input
                className="field"
                value={address.pincode}
                onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Phone</label>
              <input
                className="field"
                value={address.phone}
                onChange={(e) => setAddress({ ...address, phone: e.target.value })}
              />
            </div>
          </div>
        </section>

        <div className="flex items-center gap-4 lg:col-span-2">
          <button type="submit" disabled={saving} className="btn btn-primary">
            {saving ? "Saving…" : "Save changes"}
          </button>
          {saved && <span className="text-[0.84rem] text-muted">{saved}</span>}
        </div>
      </form>
    </div>
  );
}

function StatLink({ href, Icon, label, value }) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-4 border border-line bg-white p-5 transition-colors hover:border-ink"
    >
      <Icon className="h-6 w-6 text-ink-soft" />
      <div>
        <p className="text-[0.9rem]">{label}</p>
        <p className="mt-0.5 text-[0.78rem] text-muted">{value}</p>
      </div>
    </Link>
  );
}
