import { Suspense } from "react";
import { AdminOrdersList } from "@/components/admin-orders-list";
import { requireOwnerOrRedirect } from "@/lib/admin-guard";
import { getAdminOrders } from "@/lib/orders";

async function AdminOrdersLoader() {
  const { supabase } = await requireOwnerOrRedirect();
  return <AdminOrdersList orders={await getAdminOrders(supabase)} />;
}

export default function AdminOrdersPage() {
  return (
    <section>
      <h1 className="section-title mb-6">Customer Orders</h1>
      <Suspense fallback={<div className="skeleton h-44" />}>
        <AdminOrdersLoader />
      </Suspense>
    </section>
  );
}
