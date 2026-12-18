import { AdminProductForm } from "@/components/admin-product-form";
import { assertAdminPageOrNotFound } from "@/lib/admin-guard";

export default function AdminNewProductPage() {
  assertAdminPageOrNotFound();

  return <AdminProductForm mode="create" />;
}
