import type { Order, PaymentMethod, PaymentStatus, OrderStatus } from "@/generated/prisma/client";

export type { OrderStatus, PaymentStatus, PaymentMethod };

export type OrderItem = {
  name: string;
  quantity: number;
  unitPrice?: number;
};

export function parseOrderItems(itemsJson: string): OrderItem[] {
  try {
    const parsed = JSON.parse(itemsJson) as OrderItem[];
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function stringifyOrderItems(items: OrderItem[]): string {
  return JSON.stringify(items);
}

export function computeTotalFromItems(items: OrderItem[]): number {
  return items.reduce((sum, item) => sum + (item.unitPrice ?? 0) * item.quantity, 0);
}

export function derivePaymentStatus(total: number, advancePaid: number): PaymentStatus {
  if (advancePaid <= 0) return "UNPAID";
  if (advancePaid >= total) return "PAID";
  return "PARTIAL";
}

export function amountDue(total: number, advancePaid: number): number {
  return Math.max(0, total - advancePaid);
}

export const STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  NEW: ["PACKED", "CANCELLED"],
  PACKED: ["SHIPPED", "CANCELLED", "NEW"],
  SHIPPED: ["DELIVERED", "CANCELLED"],
  DELIVERED: [],
  CANCELLED: ["NEW"],
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  if (from === to) return true;
  return STATUS_TRANSITIONS[from].includes(to);
}

export function serializeOrder(order: Order) {
  const items = parseOrderItems(order.items);
  return {
    ...order,
    items,
    dueAmount: amountDue(order.totalAmount, order.advancePaid),
  };
}

export function itemsSummary(items: OrderItem[], locale: "bn" | "en" = "bn"): string {
  if (items.length === 0) return locale === "bn" ? "কোনো আইটেম নেই" : "No items";
  const first = items[0]!.name;
  if (items.length === 1) return `${first} × ${items[0]!.quantity}`;
  return locale === "bn"
    ? `${first} + আরো ${items.length - 1}টি`
    : `${first} + ${items.length - 1} more`;
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, { bn: string; en: string }> = {
  BKASH: { bn: "bKash", en: "bKash" },
  NAGAD: { bn: "Nagad", en: "Nagad" },
  COD: { bn: "ক্যাশ অন ডেলিভারি", en: "Cash on Delivery" },
  OTHER: { bn: "অন্যান্য", en: "Other" },
};

export const STATUS_LABELS: Record<OrderStatus, { bn: string; en: string }> = {
  NEW: { bn: "নতুন", en: "New" },
  PACKED: { bn: "প্যাক করা", en: "Packed" },
  SHIPPED: { bn: "পাঠানো", en: "Shipped" },
  DELIVERED: { bn: "ডেলিভারি", en: "Delivered" },
  CANCELLED: { bn: "বাতিল", en: "Cancelled" },
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, { bn: string; en: string }> = {
  UNPAID: { bn: "অপরিশোধিত", en: "Unpaid" },
  PARTIAL: { bn: "আংশিক", en: "Partial" },
  PAID: { bn: "পরিশোধিত", en: "Paid" },
};
