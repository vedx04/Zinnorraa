"use client";

import { type FormEvent, useState } from "react";
import { errorMessage } from "@/lib/api-client";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export function AdminLoginForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (!isSupabaseConfigured()) {
      setError("Sign-in is unavailable: Supabase keys are not configured.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    setIsSubmitting(true);
    try {
      const { error: signInError } =
        await createBrowserSupabaseClient().auth.signInWithPassword({
          email: String(formData.get("email")).trim(),
          password: String(formData.get("password")),
        });
      if (signInError) {
        throw signInError;
      }
      // Full load on purpose: client navigation would preserve the typed password.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/admin/products");
    } catch (caught) {
      setError(errorMessage(caught));
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card w-full max-w-md p-5 sm:p-8">
      <p className="eyebrow">Owner Studio</p>
      <h1 className="mt-2 font-serif text-3xl font-medium">Owner Sign In</h1>

      {error && (
        <p role="alert" className="alert-error mt-4">
          {error}
        </p>
      )}

      <div className="mt-6 space-y-4">
        <div>
          <label htmlFor="email" className="label">
            Owner Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="field"
          />
        </div>
        <div>
          <label htmlFor="password" className="label">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="field"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn btn-primary mt-6 w-full"
      >
        {isSubmitting ? "Signing In..." : "Sign In"}
      </button>
    </form>
  );
}
