import { Suspense } from "react";
import { AdminOrdersList } from "@/components/admin-orders-list";
import { requireOwnerOrRedirect } from "@/lib/admin-guard";
import { getAdminOrders } from "@/lib/orders";

async function AdminOrdersLoader() {
  const { supabase } = await requireOwnerOrRedirect();
  const orders = await getAdminOrders(supabase);
  return <AdminOrdersList initialOrders={orders} />;
}

export default function AdminOrdersPage() {
  return (
    <section>
      <div className="mb-6">
        <h1 className="font-serif text-3xl font-medium text-foreground sm:text-4xl">
          Customer Orders
        </h1>
        <p className="mt-1 text-sm text-muted">
          Track WhatsApp orders, update fulfilment status, and message customers
          directly.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-44 animate-pulse rounded-3xl bg-surface" />
            <div className="h-44 animate-pulse rounded-3xl bg-surface" />
          </div>
        }
      >
        <AdminOrdersLoader />
      </Suspense>
    </section>
  );
}
