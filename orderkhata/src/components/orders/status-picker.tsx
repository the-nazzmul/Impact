"use client";

import { cn } from "@/lib/utils";
import { STATUS_LABELS, type OrderStatus } from "@/lib/orders";
import type { Locale } from "@/lib/i18n";
import { Package, Truck, CheckCircle2, XCircle, Inbox } from "lucide-react";

const STATUS_CONFIG: Record<
  OrderStatus,
  { icon: typeof Package; color: string; activeColor: string }
> = {
  NEW: { icon: Inbox, color: "border-blue-200 text-blue-700", activeColor: "bg-blue-600 text-white border-blue-600" },
  PACKED: { icon: Package, color: "border-amber-200 text-amber-700", activeColor: "bg-amber-500 text-white border-amber-500" },
  SHIPPED: { icon: Truck, color: "border-purple-200 text-purple-700", activeColor: "bg-purple-600 text-white border-purple-600" },
  DELIVERED: { icon: CheckCircle2, color: "border-teal-200 text-teal-700", activeColor: "bg-teal-600 text-white border-teal-600" },
  CANCELLED: { icon: XCircle, color: "border-slate-200 text-slate-500", activeColor: "bg-slate-500 text-white border-slate-500" },
};

const DISPLAY_STATUSES: OrderStatus[] = ["NEW", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"];

export function StatusPicker({
  value,
  onChange,
  locale,
}: {
  value: OrderStatus;
  onChange: (status: OrderStatus) => void;
  locale: Locale;
}) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {DISPLAY_STATUSES.map((status) => {
        const config = STATUS_CONFIG[status];
        const Icon = config.icon;
        const isActive = value === status;
        return (
          <button
            key={status}
            type="button"
            onClick={() => onChange(status)}
            className={cn(
              "flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 text-sm font-medium transition-all",
              isActive ? config.activeColor : `bg-white ${config.color} hover:bg-slate-50`,
            )}
          >
            <Icon className="h-5 w-5" />
            {STATUS_LABELS[status][locale]}
          </button>
        );
      })}
    </div>
  );
}
