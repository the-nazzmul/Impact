"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { toast } from "sonner";
import { Copy, MessageCircle, Trash2 } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { useLocale } from "@/components/providers/locale-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge, PaymentBadge } from "@/components/orders/status-badge";
import { apiFetch, formatBdt } from "@/lib/utils";
import {
  orderConfirmMessage,
  paymentReminderMessage,
  shippingUpdateMessage,
  whatsappUrl,
} from "@/lib/whatsapp";
import type { OrderItem } from "@/lib/orders";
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
  status: "NEW" | "PACKED" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  paymentStatus: "UNPAID" | "PARTIAL" | "PAID";
  notes?: string | null;
  courierName?: string | null;
  trackingNumber?: string | null;
};

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { m, locale } = useLocale();
  const [order, setOrder] = useState<Order | null>(null);
  const [status, setStatus] = useState("");
  const [courierName, setCourierName] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [advancePaid, setAdvancePaid] = useState("");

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

  if (!order) return <AppShell><p className="p-4">{m("loading")}</p></AppShell>;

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

  const copyMessage = async (text: string) => {
    await navigator.clipboard.writeText(text);
    toast.success(m("copied"));
  };

  const save = async () => {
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
    const res = await apiFetch(`/api/orders/${id}`, {
      method: "DELETE",
    });
    if (!res.success) {
      toast.error(res.error.message);
      return;
    }
    toast.success(m("orderDeleted"));
    router.push("/orders");
  };

  return (
    <AppShell>
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{order.customerName}</h1>
          <p className="text-slate-500">{order.customerPhone}</p>
          <div className="mt-2 flex gap-2">
            <StatusBadge status={order.status} locale={locale as Locale} />
            <PaymentBadge status={order.paymentStatus} locale={locale as Locale} />
          </div>
        </div>
        <Button variant="destructive" size="sm" onClick={() => void remove()}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{m("items")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {order.items.map((item, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span>
                  {item.name} × {item.quantity}
                </span>
                {item.unitPrice != null && (
                  <span>{formatBdt(item.unitPrice * item.quantity)}</span>
                )}
              </div>
            ))}
            <div className="border-t pt-2 font-medium">
              {m("total")}: {formatBdt(order.totalAmount)} | {m("due")}: {formatBdt(order.dueAmount)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{m("status")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>{m("status")}</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["NEW", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"].map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{m("advance")}</Label>
              <Input type="number" value={advancePaid} onChange={(e) => setAdvancePaid(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>{m("courier")}</Label>
              <Input value={courierName} onChange={(e) => setCourierName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>{m("tracking")}</Label>
              <Input value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} />
            </div>
            <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => void save()}>
              {m("save")}
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-base">WhatsApp</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {[
            { label: "Confirm", msg: orderConfirmMessage(templateParams, locale as Locale) },
            { label: "Payment", msg: paymentReminderMessage(templateParams, locale as Locale) },
            { label: "Shipping", msg: shippingUpdateMessage(templateParams, locale as Locale) },
          ].map(({ label, msg }) => (
            <div key={label} className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => void copyMessage(msg)}>
                <Copy className="mr-1 h-4 w-4" />
                {label}
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a href={whatsappUrl(order.customerPhone, msg)} target="_blank" rel="noreferrer">
                  <MessageCircle className="mr-1 h-4 w-4" />
                  {m("openWhatsapp")}
                </a>
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </AppShell>
  );
}
