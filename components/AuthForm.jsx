"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useStore } from "./StoreProvider";

export default function AuthForm({ mode = "login" }) {
  const isRegister = mode === "register";
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/account";
  const { refreshUser, toast } = useStore();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    setError("");
  }

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(
        isRegister ? "/api/auth/register" : "/api/auth/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        setLoading(false);
        return;
      }

      await refreshUser();
      toast(isRegister ? "Welcome to Sigma" : `Welcome back, ${data.user.name}`);
      router.push(next);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto grid min-h-[78vh] max-w-[1400px] items-center gap-14 px-5 py-14 sm:px-6 lg:grid-cols-2 lg:px-10">
      <div className="mx-auto w-full max-w-md">
        <p className="eyebrow">{isRegister ? "New here" : "Welcome back"}</p>
        <h1 className="font-display mt-4 text-5xl">
          {isRegister ? "Create your account" : "Sign in"}
        </h1>
        <p className="mt-3 text-[0.9rem] text-muted">
          {isRegister
            ? "Save your wishlist, check out faster and follow every order."
            : "Access your orders, wishlist and saved addresses."}
        </p>

        <form onSubmit={submit} className="mt-9 space-y-5">
          {isRegister && (
            <div>
              <label className="label">Full name</label>
              <input
                className="field"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="Your name"
                required
              />
            </div>
          )}

          <div>
            <label className="label">Email</label>
            <input
              type="email"
              className="field"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              placeholder="you@email.com"
              required
            />
          </div>

          {isRegister && (
            <div>
              <label className="label">Phone (optional)</label>
              <input
                type="tel"
                className="field"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                placeholder="10-digit mobile number"
              />
            </div>
          )}

          <div>
            <label className="label">Password</label>
            <input
              type="password"
              className="field"
              value={form.password}
              onChange={(e) => set("password", e.target.value)}
              placeholder={isRegister ? "At least 6 characters" : "••••••••"}
              required
            />
          </div>

          {error && (
            <p className="border border-red-200 bg-red-50 p-3 text-[0.82rem] text-red-700">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading} className="btn btn-primary w-full">
            {loading
              ? "Please wait…"
              : isRegister
                ? "Create account"
                : "Sign in"}
          </button>
        </form>

        <p className="mt-7 text-[0.86rem] text-muted">
          {isRegister ? "Already have an account? " : "New to Sigma? "}
          <Link
            href={isRegister ? `/login?next=${next}` : `/register?next=${next}`}
            className="text-ink underline underline-offset-4"
          >
            {isRegister ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </div>

      {/* editorial side panel */}
      <div className="relative hidden overflow-hidden bg-ink lg:block lg:h-[78vh]">
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?auto=format&fit=crop&w=1400&q=80)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-paper">
          <p className="text-[0.66rem] uppercase tracking-[0.28em] text-white/50">
            Sigma members
          </p>
          <p className="font-display mt-4 text-4xl leading-tight">
            48-hour early access
            <br />
            to every new drop.
          </p>
        </div>
      </div>
    </div>
  );
}
