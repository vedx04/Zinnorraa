"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { apiRequest, errorMessage } from "@/lib/api-client";
import {
  formatINR,
  formatOrderDate,
  normalizeWhatsAppDigits,
  whatsappUrl,
} from "@/lib/format";
import {
  ORDER_STATUSES,
  type OrderRecord,
  type OrderStatus,
} from "@/lib/schemas";

const STATUS_BADGE_CLASS: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-900",
  confirmed: "bg-sky-100 text-sky-900",
  paid: "bg-emerald-100 text-emerald-900",
  shipped: "bg-indigo-100 text-indigo-900",
  delivered: "bg-stone-200 text-stone-900",
  cancelled: "bg-red-100 text-red-900",
};

export function AdminOrdersList({ orders }: { orders: OrderRecord[] }) {
  const router = useRouter();
  const [isRefreshing, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<{
    order: OrderRecord;
    error: string | null;
  } | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<OrderStatus | "all">("all");

  const needle = query.trim().toLowerCase();
  const matches = orders.filter((order) =>
    [order.orderNumber, order.customerName, order.phone].some((value) =>
      value.toLowerCase().includes(needle)
    )
  );
  const visible = matches.filter(
    (order) => status === "all" || order.status === status
  );

  const refresh = () => startTransition(() => router.refresh());

  const changeStatus = async (
    order: OrderRecord,
    select: HTMLSelectElement
  ) => {
    setBusyId(order.id);
    setError(null);
    try {
      await apiRequest(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        json: { status: select.value },
      });
      refresh();
    } catch (caught) {
      select.value = order.status;
      setError(`${order.orderNumber}: ${errorMessage(caught)}`);
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) {
      return;
    }
    const { order } = deleting;
    setBusyId(order.id);
    setDeleting({ order, error: null });
    try {
      await apiRequest(`/api/admin/orders/${order.id}`, { method: "DELETE" });
      setDeleting(null);
      refresh();
    } catch (caught) {
      setDeleting({ order, error: errorMessage(caught) });
    } finally {
      setBusyId(null);
    }
  };

  if (orders.length === 0) {
    return (
      <div className="card px-6 py-16 text-center">
        <h2 className="section-title">No orders yet</h2>
        <p className="mt-2 text-sm text-muted">
          Orders are saved here when customers check out.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search by order number, name, or phone"
        aria-label="Search orders"
        className="field"
      />
      <div
        role="group"
        aria-label="Filter by status"
        className="flex gap-2 overflow-x-auto pb-1"
      >
        {(["all", ...ORDER_STATUSES] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setStatus(option)}
            aria-pressed={status === option}
            className={`chip ${status === option ? "chip-active" : ""}`}
          >
            {option} (
            {option === "all"
              ? matches.length
              : matches.filter((order) => order.status === option).length}
            )
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="alert-error">
          {error}
        </p>
      )}

      {visible.length === 0 && (
        <p className="card px-6 py-10 text-center text-sm text-muted">
          No orders match these filters.
        </p>
      )}

      {visible.map((order) => {
        const disabled = busyId === order.id || isRefreshing;
        return (
          <article key={order.id} className="card p-4 sm:p-6">
            <div className="flex flex-col gap-4 border-b border-border pb-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="break-all font-mono text-base font-semibold">
                    {order.orderNumber}
                  </h2>
                  <span className={`badge ${STATUS_BADGE_CLASS[order.status]}`}>
                    {order.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {formatOrderDate(order.createdAt)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                <select
                  key={order.status}
                  defaultValue={order.status}
                  disabled={disabled}
                  onChange={(event) => changeStatus(order, event.target)}
                  aria-label={`Status of ${order.orderNumber}`}
                  className="field col-span-2 capitalize sm:w-40"
                >
                  {ORDER_STATUSES.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
                <a
                  href={whatsappUrl(
                    normalizeWhatsAppDigits(order.phone),
                    `Hi ${order.customerName}, thank you for your Zinnorraa order ${order.orderNumber} (${formatINR(order.total)}).`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  WhatsApp
                </a>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => setDeleting({ order, error: null })}
                  className="btn btn-outline-danger"
                >
                  Delete
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-5 md:grid-cols-12">
              <div className="space-y-1 text-sm md:col-span-5">
                <p className="font-medium">{order.customerName}</p>
                <p className="text-muted">
                  <a href={`tel:${order.phone}`}>{order.phone}</a>
                </p>
                <p className="whitespace-pre-line text-muted">
                  {order.address}
                </p>
                {order.notes && (
                  <p className="rounded-xl bg-surface px-3 py-2 text-xs">
                    Note: {order.notes}
                  </p>
                )}
              </div>

              <div className="md:col-span-7">
                <ul className="divide-y divide-border/70 rounded-2xl border border-border bg-background/60 px-4">
                  {order.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 py-2.5 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium">{item.productName}</p>
                        <p className="text-xs text-muted">
                          Qty {item.quantity} &times;{" "}
                          {formatINR(item.priceAtPurchase)}
                        </p>
                      </div>
                      <p className="font-medium">
                        {formatINR(item.priceAtPurchase * item.quantity)}
                      </p>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 flex items-center justify-between px-1">
                  <span className="eyebrow">Total</span>
                  <span className="font-serif text-xl font-semibold">
                    {formatINR(order.total)}
                  </span>
                </p>
              </div>
            </div>
          </article>
        );
      })}

      {deleting && (
        <ConfirmDialog
          title="Delete this order?"
          message={`Order ${deleting.order.orderNumber} from ${deleting.order.customerName} will be permanently removed.`}
          confirmLabel="Delete"
          error={deleting.error}
          busy={busyId === deleting.order.id}
          onConfirm={confirmDelete}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
