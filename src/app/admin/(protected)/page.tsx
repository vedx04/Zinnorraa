import { redirect } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { requireOwnerOrRedirect } from "@/lib/admin-guard";

async function AdminRedirector(): Promise<ReactNode> {
  await requireOwnerOrRedirect();
  redirect("/admin/products");
  return null;
}

export default function AdminRootPage() {
  return (
    <Suspense fallback={null}>
      <AdminRedirector />
    </Suspense>
  );
}
