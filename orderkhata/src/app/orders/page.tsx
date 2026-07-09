"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { useLocale } from "@/components/providers/locale-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge, PaymentBadge } from "@/components/orders/status-badge";
import { apiFetch, formatBdt } from "@/lib/utils";
import { itemsSummary } from "@/lib/orders";
import type { Locale } from "@/lib/i18n";
import { Plus } from "lucide-react";

type Order = {
  id: string;
  customerName: string;
  customerPhone: string;
  totalAmount: number;
  advancePaid: number;
  dueAmount: number;
  status: "NEW" | "PACKED" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  paymentStatus: "UNPAID" | "PARTIAL" | "PAID";
  items: { name: string; quantity: number }[];
  createdAt: string;
};

function OrdersContent() {
  const { m, locale } = useLocale();
  const searchParams = useSearchParams();
  const [orders, setOrders] = useState<Order[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  const query = new URLSearchParams(searchParams.toString());
  if (q) query.set("q", q);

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
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold">{m("orders")}</h1>
        <Button className="bg-emerald-600 hover:bg-emerald-700" asChild>
          <Link href="/orders/new">
            <Plus className="mr-1 h-4 w-4" />
            {m("newOrder")}
          </Link>
        </Button>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <Input
          placeholder={m("searchPlaceholder")}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="max-w-xs"
        />
        {["all", "today", "payment=DUE", "status=NEW"].map((filter) => {
          const href = filter === "all" ? "/orders" : `/orders?${filter.includes("=") ? filter : `date=${filter}`}`;
          const label =
            filter === "all"
              ? m("all")
              : filter === "today"
                ? m("todayOrders")
                : filter.includes("DUE")
                  ? m("duePayments")
                  : m("toShip");
          return (
            <Button key={filter} variant="outline" size="sm" asChild>
              <Link href={href}>{label}</Link>
            </Button>
          );
        })}
      </div>

      {loading ? (
        <p className="text-slate-500">{m("loading")}</p>
      ) : orders.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-slate-500">{m("noOrders")}</CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link key={order.id} href={`/orders/${order.id}`}>
              <Card className="transition-shadow hover:shadow-md">
                <CardContent className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold">{order.customerName}</p>
                    <p className="text-sm text-slate-500">{order.customerPhone}</p>
                    <p className="text-sm text-slate-600">
                      {itemsSummary(order.items, locale as Locale)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{formatBdt(order.totalAmount)}</span>
                    {order.dueAmount > 0 && (
                      <span className="text-sm text-red-600">
                        {m("due")}: {formatBdt(order.dueAmount)}
                      </span>
                    )}
                    <StatusBadge status={order.status} locale={locale as Locale} />
                    <PaymentBadge status={order.paymentStatus} locale={locale as Locale} />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </AppShell>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="p-8">Loading...</div>}>
      <OrdersContent />
    </Suspense>
  );
}
