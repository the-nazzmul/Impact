"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocale } from "@/components/providers/locale-provider";
import { apiFetch } from "@/lib/utils";
import type { OrderItem } from "@/lib/orders";
import { Plus, Trash2 } from "lucide-react";

type OrderFormProps = {
  initial?: {
    customerName?: string;
    customerPhone?: string;
    customerAddress?: string;
    items?: OrderItem[];
    totalAmount?: number;
    advancePaid?: number;
    paymentMethod?: string;
    notes?: string;
  };
  onSuccess: (orderId: string) => void;
  submitUrl?: string;
};

export function OrderForm({ initial, onSuccess, submitUrl = "/api/orders" }: OrderFormProps) {
  const { m } = useLocale();
  const [loading, setLoading] = useState(false);
  const [customerName, setCustomerName] = useState(initial?.customerName ?? "");
  const [customerPhone, setCustomerPhone] = useState(initial?.customerPhone ?? "");
  const [customerAddress, setCustomerAddress] = useState(initial?.customerAddress ?? "");
  const [items, setItems] = useState<OrderItem[]>(
    initial?.items?.length ? initial.items : [{ name: "", quantity: 1, unitPrice: 0 }],
  );
  const [advancePaid, setAdvancePaid] = useState(String(initial?.advancePaid ?? 0));
  const [paymentMethod, setPaymentMethod] = useState(initial?.paymentMethod ?? "COD");
  const [notes, setNotes] = useState(initial?.notes ?? "");

  const computedTotal = items.reduce((s, i) => s + (i.unitPrice ?? 0) * i.quantity, 0);

  const updateItem = (index: number, patch: Partial<OrderItem>) => {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        customerName,
        customerPhone,
        customerAddress: customerAddress || undefined,
        items: items.filter((i) => i.name.trim()),
        totalAmount: computedTotal || undefined,
        advancePaid: Number(advancePaid) || 0,
        paymentMethod,
        notes: notes || undefined,
      };

      const res = await apiFetch<{ order: { id: string } }>(submitUrl, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (!res.success) {
        toast.error(res.error.message);
        return;
      }

      toast.success(m("orderCreated"));
      onSuccess(res.data.order.id);
    } catch {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{m("customerName")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">{m("customerName")}</Label>
              <Input
                id="name"
                required
                minLength={2}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">{m("customerPhone")}</Label>
              <Input
                id="phone"
                required
                placeholder="01XXXXXXXXX"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="address">{m("customerAddress")}</Label>
            <Textarea
              id="address"
              rows={2}
              value={customerAddress}
              onChange={(e) => setCustomerAddress(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">{m("items")}</CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setItems((p) => [...p, { name: "", quantity: 1, unitPrice: 0 }])}
          >
            <Plus className="mr-1 h-4 w-4" />
            {m("addItem")}
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {items.map((item, index) => (
            <div key={index} className="grid gap-2 rounded-lg border p-3 sm:grid-cols-[1fr_80px_100px_40px]">
              <Input
                placeholder={m("itemName")}
                required
                value={item.name}
                onChange={(e) => updateItem(index, { name: e.target.value })}
              />
              <Input
                type="number"
                min={1}
                value={item.quantity}
                onChange={(e) => updateItem(index, { quantity: Number(e.target.value) })}
              />
              <Input
                type="number"
                min={0}
                placeholder={m("unitPrice")}
                value={item.unitPrice ?? 0}
                onChange={(e) => updateItem(index, { unitPrice: Number(e.target.value) })}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={items.length === 1}
                onClick={() => setItems((p) => p.filter((_, i) => i !== index))}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <p className="text-sm font-medium text-slate-700">
            {m("total")}: ৳{computedTotal.toLocaleString("en-BD")}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="grid gap-4 pt-6 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>{m("advance")}</Label>
            <Input
              type="number"
              min={0}
              max={computedTotal}
              value={advancePaid}
              onChange={(e) => setAdvancePaid(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>{m("paymentMethod")}</Label>
            <Select value={paymentMethod} onValueChange={setPaymentMethod}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="COD">COD</SelectItem>
                <SelectItem value="BKASH">bKash</SelectItem>
                <SelectItem value="NAGAD">Nagad</SelectItem>
                <SelectItem value="OTHER">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>{m("notes")}</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
          </div>
        </CardContent>
      </Card>

      <Button type="submit" className="h-14 w-full bg-teal-600 text-base hover:bg-teal-700" disabled={loading}>
        {loading ? m("loading") : m("save")}
      </Button>
    </form>
  );
}
