"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Banknote, Truck, CalendarDays } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useLocale } from "@/components/providers/locale-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch, formatBdt } from "@/lib/utils";

type Stats = {
  todayCount: number;
  dueOrders: number;
  toShipCount: number;
  dueAmount: number;
};

export default function DashboardPage() {
  const { m } = useLocale();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    void apiFetch<{ stats: Stats }>("/api/orders/stats").then((res) => {
      if (res.success) setStats(res.data.stats);
    });
  }, []);

  const cards = [
    { label: m("todayOrders"), value: stats?.todayCount ?? 0, icon: CalendarDays, href: "/orders?date=today" },
    { label: m("duePayments"), value: formatBdt(stats?.dueAmount ?? 0), icon: Banknote, href: "/orders?payment=DUE" },
    { label: m("toShip"), value: stats?.toShipCount ?? 0, icon: Truck, href: "/orders?status=NEW" },
  ];

  return (
    <AppShell>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">{m("dashboard")}</h1>
        <Button className="bg-emerald-600 hover:bg-emerald-700" asChild>
          <Link href="/orders/new">
            <Plus className="mr-1 h-4 w-4" />
            {m("newOrder")}
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map(({ label, value, icon: Icon, href }) => (
          <Link key={label} href={href}>
            <Card className="transition-shadow hover:shadow-md">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-500">{label}</CardTitle>
                <Icon className="h-4 w-4 text-emerald-600" />
              </CardHeader>
              <CardContent>
                {stats ? (
                  <p className="text-2xl font-bold">{value}</p>
                ) : (
                  <Skeleton className="h-8 w-20" />
                )}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
