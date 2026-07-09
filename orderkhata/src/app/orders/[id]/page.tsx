"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { toast } from "sonner";
import { Copy, MessageCircle, Trash2, Phone, MapPin, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { useLocale } from "@/components/providers/locale-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusBadge, PaymentBadge } from "@/components/orders/status-badge";
import { StatusPicker } from "@/components/orders/status-picker";
import { PaymentScreenshotUpload } from "@/components/orders/payment-screenshot-upload";
import { apiFetch, formatBdt } from "@/lib/utils";
import {
  orderConfirmMessage,
  paymentReminderMessage,
  shippingUpdateMessage,
  whatsappUrl,
} from "@/lib/whatsapp";
import type { OrderItem, OrderStatus } from "@/lib/orders";
import type { Locale } from "@/lib/i18n";

type Order = {
  id: string;
  version: number;
  customerName: string;
  customerPhone: string;
  customerAddress?: string | null;
  items: OrderItem[];
  totalAmount: number;
  advancePaid: number;
  dueAmount: number;
  paymentMethod: string;
  status: OrderStatus;
  paymentStatus: "UNPAID" | "PARTIAL" | "PAID";
  notes?: string | null;
  courierName?: string | null;
  trackingNumber?: string | null;
  paymentScreenshotPath?: string | null;
  paymentTransactionId?: string | null;
};

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { m, locale } = useLocale();
  const [order, setOrder] = useState<Order | null>(null);
  const [status, setStatus] = useState<OrderStatus>("NEW");
  const [courierName, setCourierName] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [advancePaid, setAdvancePaid] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const res = await apiFetch<{ order: Order }>(`/api/orders/${id}`);
    if (res.success) {
      setOrder(res.data.order);
      setStatus(res.data.order.status);
      setCourierName(res.data.order.courierName ?? "");
      setTrackingNumber(res.data.order.trackingNumber ?? "");
      setAdvancePaid(String(res.data.order.advancePaid));
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!order) {
    return (
      <AppShell>
        <div className="space-y-3">
          <div className="h-10 w-48 animate-pulse rounded-xl bg-white" />
          <div className="h-40 animate-pulse rounded-2xl bg-white" />
          <div className="h-40 animate-pulse rounded-2xl bg-white" />
        </div>
      </AppShell>
    );
  }

  const shop = user?.shop;
  const templateParams = {
    shopName: shop?.name ?? "Shop",
    customerName: order.customerName,
    items: order.items,
    totalAmount: order.totalAmount,
    advancePaid: order.advancePaid,
    bkashNumber: shop?.bkashNumber,
    nagadNumber: shop?.nagadNumber,
    courierName: order.courierName,
    trackingNumber: order.trackingNumber,
  };

  const save = async () => {
    setSaving(true);
    const res = await apiFetch<{ order: Order }>(`/api/orders/${id}`, {
      method: "PATCH",
      body: JSON.stringify({
        version: order.version,
        status,
        courierName: courierName || null,
        trackingNumber: trackingNumber || null,
        advancePaid: Number(advancePaid),
      }),
    });
    setSaving(false);
    if (!res.success) {
      toast.error(res.error.code === "CONFLICT" ? m("conflict") : res.error.message);
      if (res.error.code === "CONFLICT") void load();
      return;
    }
    setOrder(res.data.order);
    toast.success(m("orderUpdated"));
  };

  const remove = async () => {
    if (!confirm(m("confirmDelete"))) return;
    const res = await apiFetch(`/api/orders/${id}`, { method: "DELETE" });
    if (!res.success) {
      toast.error(res.error.message);
      return;
    }
    toast.success(m("orderDeleted"));
    router.push("/orders");
  };

  const waButtons = [
    { label: "কনফার্ম", msg: orderConfirmMessage(templateParams, locale as Locale), color: "bg-green-50 text-green-800 border-green-200" },
    { label: "পেমেন্ট", msg: paymentReminderMessage(templateParams, locale as Locale), color: "bg-pink-50 text-pink-800 border-pink-200" },
    { label: "শিপিং", msg: shippingUpdateMessage(templateParams, locale as Locale), color: "bg-blue-50 text-blue-800 border-blue-200" },
  ];

  return (
    <AppShell>
      <Link
        href="/orders"
        className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-teal-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        সব অর্ডার
      </Link>

      {/* Header */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{order.customerName}</h1>
            <a
              href={`tel:${order.customerPhone}`}
              className="mt-1 flex items-center gap-1.5 text-teal-700 hover:underline"
            >
              <Phone className="h-4 w-4" />
              {order.customerPhone}
            </a>
            {order.customerAddress && (
              <p className="mt-1 flex items-start gap-1.5 text-sm text-slate-500">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                {order.customerAddress}
              </p>
            )}
          </div>
          <Button variant="ghost" size="icon" className="text-red-500 hover:bg-red-50 hover:text-red-600" onClick={() => void remove()}>
            <Trash2 className="h-5 w-5" />
          </Button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <StatusBadge status={order.status} locale={locale as Locale} />
          <PaymentBadge status={order.paymentStatus} locale={locale as Locale} />
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-3 text-center">
          <div>
            <p className="text-xs text-slate-500">{m("total")}</p>
            <p className="font-bold text-slate-900">{formatBdt(order.totalAmount)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">{m("advance")}</p>
            <p className="font-bold text-teal-700">{formatBdt(order.advancePaid)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">{m("due")}</p>
            <p className={`font-bold ${order.dueAmount > 0 ? "text-amber-600" : "text-slate-900"}`}>
              {formatBdt(order.dueAmount)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Items */}
        <Card className="rounded-2xl border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">{m("items")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {order.items.map((item, i) => (
              <div key={i} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
                <span className="font-medium">
                  {item.name} × {item.quantity}
                </span>
                {item.unitPrice != null && (
                  <span className="text-slate-600">{formatBdt(item.unitPrice * item.quantity)}</span>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Status update */}
        <Card className="rounded-2xl border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">স্ট্যাটাস বদলান</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <StatusPicker value={status} onChange={setStatus} locale={locale as Locale} />
            <div className="space-y-2">
              <Label>{m("advance")} (৳)</Label>
              <Input
                type="number"
                value={advancePaid}
                onChange={(e) => setAdvancePaid(e.target.value)}
                className="h-12 text-base"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>{m("courier")}</Label>
                <Input value={courierName} onChange={(e) => setCourierName(e.target.value)} className="h-12" placeholder="Pathao, RedX..." />
              </div>
              <div className="space-y-2">
                <Label>{m("tracking")}</Label>
                <Input value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} className="h-12" />
              </div>
            </div>
            <Button
              className="h-12 w-full bg-teal-600 text-base hover:bg-teal-700"
              onClick={() => void save()}
              disabled={saving}
            >
              {saving ? m("loading") : m("save")}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Payment screenshot */}
      <Card className="mt-4 rounded-2xl border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">{m("paymentScreenshot")}</CardTitle>
        </CardHeader>
        <CardContent>
          <PaymentScreenshotUpload
            orderId={order.id}
            hasScreenshot={Boolean(order.paymentScreenshotPath)}
            transactionId={order.paymentTransactionId}
            onUploaded={() => void load()}
          />
        </CardContent>
      </Card>

      {/* WhatsApp */}
      <Card className="mt-4 rounded-2xl border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <MessageCircle className="h-5 w-5 text-green-600" />
            WhatsApp মেসেজ
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {waButtons.map(({ label, msg, color }) => (
            <div key={label} className={`flex items-center justify-between rounded-xl border p-3 ${color}`}>
              <span className="font-medium">{label} মেসেজ</span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-white"
                  onClick={() => {
                    void navigator.clipboard.writeText(msg);
                    toast.success(m("copied"));
                  }}
                >
                  <Copy className="h-4 w-4" />
                </Button>
                <Button size="sm" className="bg-green-600 hover:bg-green-700" asChild>
                  <a href={whatsappUrl(order.customerPhone, msg)} target="_blank" rel="noreferrer">
                    <MessageCircle className="h-4 w-4" />
                    পাঠান
                  </a>
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </AppShell>
  );
}
