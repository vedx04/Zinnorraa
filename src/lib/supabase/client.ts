"use client";

import { createBrowserClient } from "@supabase/ssr";
import {
  getSupabaseAnonKey,
  getSupabaseUrl,
} from "@/lib/supabase/public-env";

export function createBrowserSupabaseClient() {
  const url = getSupabaseUrl();
  const key = getSupabaseAnonKey();

  if (!url || !key) {
    throw new Error(
      "Supabase URL and anon/publishable key must be configured in environment variables."
    );
  }

  return createBrowserClient(url, key);
}
