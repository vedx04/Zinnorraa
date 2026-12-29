import { redirect } from "next/navigation";
import { Suspense } from "react";
import { requireOwnerOrRedirect } from "@/lib/admin-guard";

async function AdminRedirector() {
  await requireOwnerOrRedirect();
  redirect("/admin/products");
}

export default function AdminRootPage() {
  return (
    <Suspense fallback={null}>
      <AdminRedirector />
    </Suspense>
  );
}
