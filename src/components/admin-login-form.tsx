"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/public-env";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const configured = isSupabaseConfigured();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (!configured) {
      setErrorMessage(
        "Supabase URL and anon key are not configured yet. Fill them in .env.local or Vercel environment variables."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        throw new Error(error.message);
      }

      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to sign in"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent-hover">
        Zinnorraa Owner Studio
      </p>
      <h1 className="mt-2 font-serif text-3xl font-medium text-foreground">
        Owner Sign In
      </h1>
      <p className="mt-2 text-xs leading-relaxed text-muted">
        Sign in with the studio owner email and password configured in Supabase
        Authentication.
      </p>

      {!configured && (
        <div
          role="note"
          className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900"
        >
          Supabase keys are missing in this environment. Set{" "}
          <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and{" "}
          <code>OWNER_EMAIL</code> before signing in.
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mt-4 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800"
        >
          {errorMessage}
        </div>
      )}

      <div className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="admin-email"
            className="block text-xs font-semibold uppercase tracking-[0.15em] text-foreground"
          >
            Owner Email
          </label>
          <input
            id="admin-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="owner@zinnorraa.com"
            className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="block text-xs font-semibold uppercase tracking-[0.15em] text-foreground"
          >
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-6 flex w-full items-center justify-center rounded-full bg-foreground px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-card transition hover:bg-accent disabled:opacity-60"
      >
        {isSubmitting ? "Signing In..." : "Sign In"}
      </button>
    </form>
  );
}
