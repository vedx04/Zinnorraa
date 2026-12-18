import { redirect } from "next/navigation";
import { assertAdminPageOrNotFound } from "@/lib/admin-guard";

export default function AdminRootPage() {
  assertAdminPageOrNotFound();
  redirect("/admin/products");
}
