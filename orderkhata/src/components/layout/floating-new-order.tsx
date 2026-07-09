"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { useLocale } from "@/components/providers/locale-provider";

export function FloatingNewOrder() {
  const { m } = useLocale();

  return (
    <Link
      href="/orders/new"
      className="fixed bottom-6 right-6 z-50 flex h-14 items-center gap-2 rounded-full bg-teal-600 px-5 text-base font-semibold text-white shadow-xl shadow-teal-600/40 transition-transform hover:scale-105 hover:bg-teal-700 active:scale-95 md:hidden"
    >
      <Plus className="h-5 w-5" />
      {m("newOrder")}
    </Link>
  );
}
