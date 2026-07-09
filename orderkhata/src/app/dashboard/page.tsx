"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Banknote, Truck, CalendarDays, Lightbulb } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { useLocale } from "@/components/providers/locale-provider";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/ui/stat-card";
import { apiFetch, formatBdt } from "@/lib/utils";

type Stats = {
  todayCount: number;
  dueOrders: number;
  toShipCount: number;
  dueAmount: number;
};

export default function DashboardPage() {
  const { user } = useAuth();
  const { m } = useLocale();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    void apiFetch<{ stats: Stats }>("/api/orders/stats").then((res) => {
      if (res.success) setStats(res.data.stats);
    });
  }, []);

  const firstName = user?.name?.split(" ")[0] ?? "";

  return (
    <AppShell>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          {m("welcomeBack")}{firstName ? `, ${firstName}` : ""}! 👋
        </h1>
        <p className="mt-1 text-slate-500">{user?.shop?.name}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label={m("todayOrders")}
          value={stats?.todayCount ?? 0}
          icon={CalendarDays}
          href="/orders?date=today"
          color="blue"
          loading={!stats}
        />
        <StatCard
          label={m("duePayments")}
          value={formatBdt(stats?.dueAmount ?? 0)}
          icon={Banknote}
          href="/orders?payment=DUE"
          color="amber"
          loading={!stats}
        />
        <StatCard
          label={m("toShip")}
          value={stats?.toShipCount ?? 0}
          icon={Truck}
          href="/orders?status=NEW"
          color="teal"
          loading={!stats}
        />
      </div>

      {/* Quick tip for non-tech users */}
      <div className="mt-8 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
        <div>
          <p className="font-medium text-amber-900">{m("quickTip")}</p>
          <p className="mt-1 text-sm text-amber-800">
            নতুন অর্ডার এলে সাথে সাথে এন্ট্রি করুন। পরে চ্যাটে খুঁজতে গিয়ে হারিয়ে যায়!
          </p>
        </div>
      </div>

      <div className="mt-8 hidden sm:block">
        <Button size="lg" className="h-14 bg-teal-600 px-8 text-base hover:bg-teal-700" asChild>
          <Link href="/orders/new">
            <Plus className="mr-2 h-5 w-5" />
            {m("newOrder")}
          </Link>
        </Button>
      </div>
    </AppShell>
  );
}
