import type { OrderStatus, PaymentStatus } from "@/generated/prisma/client";
import { Badge } from "@/components/ui/badge";
import { STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/orders";
import type { Locale } from "@/lib/i18n";

const statusColors: Record<OrderStatus, string> = {
  NEW: "bg-blue-100 text-blue-800",
  PACKED: "bg-amber-100 text-amber-800",
  SHIPPED: "bg-purple-100 text-purple-800",
  DELIVERED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-slate-100 text-slate-600",
};

const paymentColors: Record<PaymentStatus, string> = {
  UNPAID: "bg-red-100 text-red-800",
  PARTIAL: "bg-orange-100 text-orange-800",
  PAID: "bg-emerald-100 text-emerald-800",
};

export function StatusBadge({ status, locale }: { status: OrderStatus; locale: Locale }) {
  return (
    <Badge variant="secondary" className={statusColors[status]}>
      {STATUS_LABELS[status][locale]}
    </Badge>
  );
}

export function PaymentBadge({ status, locale }: { status: PaymentStatus; locale: Locale }) {
  return (
    <Badge variant="secondary" className={paymentColors[status]}>
      {PAYMENT_STATUS_LABELS[status][locale]}
    </Badge>
  );
}
