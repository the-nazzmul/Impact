"use client";

import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { OrderForm } from "@/components/orders/order-form";
import { useLocale } from "@/components/providers/locale-provider";

export default function NewOrderPage() {
  const router = useRouter();
  const { m } = useLocale();

  return (
    <AppShell>
      <h1 className="mb-6 text-2xl font-bold">{m("newOrder")}</h1>
      <OrderForm onSuccess={(id) => router.push(`/orders/${id}`)} />
    </AppShell>
  );
}
