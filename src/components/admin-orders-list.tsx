"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  formatINR,
  normalizeWhatsAppDigits,
  ORDER_STATUSES,
  type OrderRecord,
  type OrderStatus,
} from "@/lib/schemas";

interface AdminOrdersListProps {
  initialOrders: OrderRecord[];
}

const STATUS_BADGE_CLASS: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-900",
  confirmed: "bg-sky-100 text-sky-900",
  paid: "bg-emerald-100 text-emerald-900",
  shipped: "bg-indigo-100 text-indigo-900",
  delivered: "bg-stone-200 text-stone-900",
  cancelled: "bg-red-100 text-red-900",
};

function formatOrderDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AdminOrdersList({ initialOrders }: AdminOrdersListProps) {
  const router = useRouter();
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setBusyId(orderId);
    setErrorMessage(null);

    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = (await response.json()) as {
        order?: OrderRecord;
        error?: string;
      };

      if (!response.ok || !data.order) {
        throw new Error(data.error || "Unable to update order status");
      }

      setOrders((prev) =>
        prev.map((item) => (item.id === orderId ? data.order! : item))
      );
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to update status"
      );
    } finally {
      setBusyId(null);
    }
  };

  if (orders.length === 0) {
    return (
      <div className="rounded-3xl border border-border bg-card px-6 py-16 text-center">
        <h2 className="font-serif text-3xl font-medium text-foreground">
          No orders recorded yet
        </h2>
        <p className="mt-2 text-sm text-muted">
          When customers submit their delivery details at checkout, orders are
          saved here automatically before opening WhatsApp.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {errorMessage && (
        <div
          role="alert"
          className="rounded-2xl border border-red-300 bg-red-50 px-5 py-3 text-xs text-red-800"
        >
          {errorMessage}
        </div>
      )}

      {orders.map((order) => {
        const isBusy = busyId === order.id;
        const customerDigits = normalizeWhatsAppDigits(order.phone);
        const customerGreeting = `Hi ${order.customerName}, thank you for your Zinnorraa order ${order.orderNumber} (${formatINR(order.total)}).`;
        const customerWhatsappUrl = customerDigits
          ? `https://wa.me/${customerDigits}?text=${encodeURIComponent(
              customerGreeting
            )}`
          : null;

        return (
          <article
            key={order.id}
            className="rounded-3xl border border-border bg-card p-5 sm:p-6"
          >
            <div className="flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-base font-semibold text-foreground">
                    {order.orderNumber}
                  </span>
                  <span
                    className={`rounded-full px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                      STATUS_BADGE_CLASS[order.status]
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {formatOrderDate(order.createdAt)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-xs font-medium text-muted">
                  <span>Status</span>
                  <select
                    value={order.status}
                    disabled={isBusy}
                    onChange={(e) =>
                      handleStatusChange(order.id, e.target.value as OrderStatus)
                    }
                    className="rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium capitalize text-foreground focus:border-accent focus:outline-none disabled:opacity-50"
                  >
                    {ORDER_STATUSES.map((statusOption) => (
                      <option key={statusOption} value={statusOption}>
                        {statusOption}
                      </option>
                    ))}
                  </select>
                </label>

                {customerWhatsappUrl && (
                  <a
                    href={customerWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-foreground px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-card transition hover:bg-accent"
                  >
                    Message customer on WhatsApp
                  </a>
                )}
              </div>
            </div>

            <div className="mt-4 grid gap-5 md:grid-cols-12">
              <div className="space-y-1.5 text-sm md:col-span-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                  Customer
                </p>
                <p className="font-medium text-foreground">
                  {order.customerName}
                </p>
                <p className="text-muted">{order.phone}</p>
                <p className="whitespace-pre-line text-xs leading-relaxed text-muted">
                  {order.address}
                </p>
                {order.notes && (
                  <p className="mt-2 rounded-xl bg-surface px-3 py-2 text-xs text-foreground">
                    Note: {order.notes}
                  </p>
                )}
              </div>

              <div className="md:col-span-7">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                  Items
                </p>
                <ul className="mt-2 divide-y divide-border/70 rounded-2xl border border-border bg-background/60 px-4">
                  {order.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 py-2.5 text-sm"
                    >
                      <div>
                        <p className="font-medium text-foreground">
                          {item.productName}
                        </p>
                        <p className="text-xs text-muted">
                          Qty {item.quantity} &times;{" "}
                          {formatINR(item.priceAtPurchase)}
                        </p>
                      </div>
                      <p className="font-medium text-foreground">
                        {formatINR(item.priceAtPurchase * item.quantity)}
                      </p>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex items-center justify-between px-1">
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                    Order Total
                  </span>
                  <span className="font-serif text-xl font-semibold text-foreground">
                    {formatINR(order.total)}
                  </span>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
