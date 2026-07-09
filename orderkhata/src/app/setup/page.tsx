"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { useLocale } from "@/components/providers/locale-provider";
import { apiFetch } from "@/lib/utils";

export default function SetupPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { m } = useLocale();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    bkashNumber: "",
    nagadNumber: "",
    defaultDeliveryCharge: "60",
  });

  if (authLoading) return <div className="p-8 text-center">{m("loading")}</div>;
  if (user?.hasShop) {
    router.replace("/dashboard");
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await apiFetch("/api/shop/setup", {
      method: "POST",
      body: JSON.stringify({
        name: form.name,
        slug: form.slug || undefined,
        bkashNumber: form.bkashNumber || undefined,
        nagadNumber: form.nagadNumber || undefined,
        defaultDeliveryCharge: Number(form.defaultDeliveryCharge) || 0,
      }),
    });
    setLoading(false);
    if (!res.success) {
      toast.error(res.error.message);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <AppShell>
      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>{m("setupShop")}</CardTitle>
          <CardDescription>আপনার শপের তথ্য দিন</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>{m("shopName")}</Label>
              <Input
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>{m("shopSlug")}</Label>
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <span>/s/</span>
                <Input
                  placeholder="my-shop"
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  value={form.slug}
                  onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value.toLowerCase() }))}
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>{m("bkash")}</Label>
                <Input
                  value={form.bkashNumber}
                  onChange={(e) => setForm((p) => ({ ...p, bkashNumber: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>{m("nagad")}</Label>
                <Input
                  value={form.nagadNumber}
                  onChange={(e) => setForm((p) => ({ ...p, nagadNumber: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>{m("deliveryCharge")}</Label>
              <Input
                type="number"
                min={0}
                value={form.defaultDeliveryCharge}
                onChange={(e) => setForm((p) => ({ ...p, defaultDeliveryCharge: e.target.value }))}
              />
            </div>
            <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={loading}>
              {loading ? m("loading") : m("save")}
            </Button>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
