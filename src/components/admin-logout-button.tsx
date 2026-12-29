"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminLogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const handleLogout = async () => {
    setBusy(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={busy}
      className="rounded-full border border-border px-4 py-2 text-xs font-medium uppercase tracking-[0.15em] text-muted transition hover:border-red-400 hover:text-red-700 disabled:opacity-50"
    >
      {busy ? "Signing Out..." : "Log Out"}
    </button>
  );
}
