"use client";

import { useState } from "react";
import { apiRequest } from "@/lib/api-client";

export function AdminLogoutButton() {
  const [busy, setBusy] = useState(false);

  const logout = async () => {
    setBusy(true);
    try {
      await apiRequest("/api/admin/logout", { method: "POST" });
      // Full load on purpose: it discards any preserved admin pages.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/admin/login");
    } catch {
      setBusy(false);
      window.alert("Could not log out. Please try again.");
    }
  };

  return (
    <button
      type="button"
      onClick={logout}
      disabled={busy}
      className="btn btn-outline-danger"
    >
      {busy ? "Signing Out..." : "Log Out"}
    </button>
  );
}
