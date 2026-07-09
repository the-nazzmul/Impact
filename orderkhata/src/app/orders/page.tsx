"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Package, Search } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useLocale } from "@/components/providers/locale-provider";
import { Input } from "@/components/ui/input";
import { StatusBadge, PaymentBadge } from "@/components/orders/status-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { apiFetch, formatBdt } from "@/lib/utils";
import { itemsSummary } from "@/lib/orders";
import type { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Order = {
  id: string;
  customerName: string;
  customerPhone: string;
  totalAmount: number;
  dueAmount: number;
  status: "NEW" | "PACKED" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  paymentStatus: "UNPAID" | "PARTIAL" | "PAID";
  items: { name: string; quantity: number }[];
};

const FILTERS = [
  { key: "all", label: "সব", href: "/orders" },
  { key: "today", label: "আজ", href: "/orders?date=today" },
  { key: "due", label: "বাকি পেমেন্ট", href: "/orders?payment=DUE" },
  { key: "ship", label: "পাঠাতে হবে", href: "/orders?status=NEW" },
];

function OrdersContent() {
  const { m, locale } = useLocale();
  const searchParams = useSearchParams();
  const [orders, setOrders] = useState<Order[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  const query = new URLSearchParams(searchParams.toString());
  if (q) query.set("q", q);

  const activeFilter =
    searchParams.get("payment") === "DUE"
      ? "due"
      : searchParams.get("date") === "today"
        ? "today"
        : searchParams.get("status") === "NEW"
          ? "ship"
          : "all";

  useEffect(() => {
    setLoading(true);
    void apiFetch<{ orders: Order[] }>(`/api/orders?${query.toString()}`).then((res) => {
      if (res.success) setOrders(res.data.orders);
      setLoading(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, q]);

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{m("orders")}</h1>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <Input
          placeholder={m("searchPlaceholder")}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="h-12 border-slate-200 bg-white pl-12 text-base"
        />
      </div>

      {/* Filter chips */}
      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <Link
            key={f.key}
            href={f.href}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-all",
              activeFilter === f.key
                ? "bg-teal-600 text-white shadow-md shadow-teal-600/25"
                : "bg-white text-slate-600 border border-slate-200 hover:border-teal-300",
            )}
          >
            {f.label}
          </Link>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<Package className="h-8 w-8" />}
          title={m("noOrders")}
          description={m("noOrdersDesc")}
          actionLabel={m("newOrder")}
          actionHref="/orders/new"
        />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link key={order.id} href={`/orders/${order.id}`}>
              <div className="card-hover rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-lg font-semibold text-slate-900">
                      {order.customerName}
                    </p>
                    <p className="text-sm text-slate-500">{order.customerPhone}</p>
                    <p className="mt-1 text-sm text-slate-600">
                      {itemsSummary(order.items, locale as Locale)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-lg font-bold text-slate-900">
                      {formatBdt(order.totalAmount)}
                    </p>
                    {order.dueAmount > 0 && (
                      <p className="text-sm font-medium text-amber-600">
                        {m("due")}: {formatBdt(order.dueAmount)}
                      </p>
                    )}
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <StatusBadge status={order.status} locale={locale as Locale} />
                  <PaymentBadge status={order.paymentStatus} locale={locale as Locale} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </AppShell>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">লোড হচ্ছে...</div>}>
      <OrdersContent />
    </Suspense>
  );
}
