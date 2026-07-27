"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Monogram } from "@/components/Logo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Login failed.");
      setLoading(false);
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-5 py-12">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center">
          <Monogram size={54} />
          <h1
            className="font-display mt-4 text-3xl"
            style={{ letterSpacing: "0.2em" }}
          >
            SIGMA
          </h1>
          <p className="mt-2 text-[0.68rem] uppercase tracking-[0.24em] text-muted">
            Admin panel
          </p>
        </div>

        <form
          onSubmit={submit}
          className="mt-10 space-y-5 border border-line bg-white p-7"
        >
          <div>
            <label className="label">Admin email</label>
            <input
              type="email"
              className="field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="sigma@admin.com"
              required
            />
          </div>
          <div>
            <label className="label">Password</label>
            <input
              type="password"
              className="field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <p className="border border-red-200 bg-red-50 p-3 text-[0.82rem] text-red-700">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading} className="btn btn-primary w-full">
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-[0.78rem] text-muted">
          Authorised personnel only ·{" "}
          <a href="/" className="underline underline-offset-4">
            back to store
          </a>
        </p>
      </div>
    </div>
  );
}
