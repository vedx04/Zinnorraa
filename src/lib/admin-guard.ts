import type { SupabaseClient, User } from "@supabase/supabase-js";
import { notFound, redirect } from "next/navigation";
import { getOwnerEmail, isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type OwnerSessionResult =
  | { status: "unconfigured" }
  | { status: "unauthenticated" }
  | { status: "forbidden"; email: string }
  | { status: "authorized"; supabase: SupabaseClient; user: User };

export async function getOwnerSession(): Promise<OwnerSessionResult> {
  const ownerEmail = getOwnerEmail();
  if (!isSupabaseConfigured() || !ownerEmail) {
    return { status: "unconfigured" };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || !user.email) {
    return { status: "unauthenticated" };
  }

  if (user.email.toLowerCase() !== ownerEmail) {
    return { status: "forbidden", email: user.email };
  }

  return { status: "authorized", supabase, user };
}

export async function requireOwnerOrRedirect(): Promise<{
  supabase: SupabaseClient;
  user: User;
}> {
  const session = await getOwnerSession();

  if (session.status === "unconfigured" || session.status === "unauthenticated") {
    redirect("/admin/login");
  }

  if (session.status === "forbidden") {
    notFound();
  }

  return { supabase: session.supabase, user: session.user };
}
