"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, Store } from "lucide-react";
import { OrderForm } from "@/components/orders/order-form";
import { apiFetch } from "@/lib/utils";

export default function PublicOrderPage() {
  const { slug } = useParams<{ slug: string }>();
  const [shopName, setShopName] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    void apiFetch<{ shop: { name: string } }>(`/api/public/${slug}/orders`).then((res) => {
      if (res.success) setShopName(res.data.shop.name);
    });
  }, [slug]);

  if (done) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-lg">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-teal-100">
            <CheckCircle2 className="h-8 w-8 text-teal-600" />
          </div>
          <p className="text-xl font-bold text-slate-900">ধন্যবাদ!</p>
          <p className="mt-2 text-slate-600">আপনার অর্ডার পেয়েছি। শীঘ্রই যোগাযোগ করা হবে।</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-lg">
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-100">
            <Store className="h-6 w-6 text-teal-700" />
          </div>
          <div>
            <p className="text-sm text-slate-500">অর্ডার করুন</p>
            <p className="text-xl font-bold text-slate-900">{shopName || "..."}</p>
          </div>
        </div>
        <OrderForm
          submitUrl={`/api/public/${slug}/orders`}
          onSuccess={() => setDone(true)}
        />
      </div>
    </div>
  );
}
