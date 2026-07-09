"use client";

import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { useLocale } from "@/components/providers/locale-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/utils";
import { PLAN_PRICES_BDT } from "@/lib/plans";

export default function SettingsPage() {
  const { user, refresh } = useAuth();
  const { m } = useLocale();
  const shop = user?.shop;
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: shop?.name ?? "",
    slug: shop?.slug ?? "",
    bkashNumber: shop?.bkashNumber ?? "",
    nagadNumber: shop?.nagadNumber ?? "",
    defaultDeliveryCharge: String(shop?.defaultDeliveryCharge ?? 0),
    publicFormEnabled: shop?.publicFormEnabled ?? true,
  });

  const save = async () => {
    setLoading(true);
    const res = await apiFetch("/api/shop/settings", {
      method: "PATCH",
      body: JSON.stringify({
        ...form,
        defaultDeliveryCharge: Number(form.defaultDeliveryCharge),
      }),
    });
    setLoading(false);
    if (!res.success) {
      toast.error(res.error.message);
      return;
    }
    await refresh();
    toast.success(m("orderUpdated"));
  };

  const publicUrl =
    typeof window !== "undefined" && shop?.slug
      ? `${window.location.origin}/s/${shop.slug}`
      : `/s/${shop?.slug}`;

  return (
    <AppShell>
      <h1 className="mb-6 text-2xl font-bold">{m("settings")}</h1>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{m("shopName")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { key: "name", label: m("shopName") },
              { key: "slug", label: m("shopSlug") },
              { key: "bkashNumber", label: m("bkash") },
              { key: "nagadNumber", label: m("nagad") },
              { key: "defaultDeliveryCharge", label: m("deliveryCharge"), type: "number" },
            ].map(({ key, label, type }) => (
              <div key={key} className="space-y-2">
                <Label>{label}</Label>
                <Input
                  type={type ?? "text"}
                  value={form[key as keyof typeof form] as string}
                  onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
                />
              </div>
            ))}
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => void save()} disabled={loading}>
              {m("save")}
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{m("publicForm")}</CardTitle>
              <CardDescription className="break-all">{publicUrl}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" onClick={() => void navigator.clipboard.writeText(publicUrl)}>
                লিংক কপি করুন
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{m("plan")}</CardTitle>
              <CardDescription>বর্তমান: {shop?.plan ?? "FREE"}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>ফ্রি — ৩০ অর্ডার/মাস (৳{PLAN_PRICES_BDT.FREE})</p>
              <p>স্টার্টার — ৩০০ অর্ডার/মাস (৳{PLAN_PRICES_BDT.STARTER})</p>
              <p>প্রো — আনলিমিটেড (৳{PLAN_PRICES_BDT.PRO})</p>
              <Button variant="outline" className="mt-2" asChild>
                <a href="/api/orders/export">{m("exportCsv")}</a>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
