"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { OrderForm } from "@/components/orders/order-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
      <div className="flex min-h-screen items-center justify-center px-4">
        <Card className="max-w-md text-center">
          <CardContent className="py-12">
            <p className="text-lg font-medium text-emerald-700">ধন্যবাদ!</p>
            <p className="mt-2 text-slate-600">শীঘ্রই যোগাযোগ করা হবে।</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-lg">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>{shopName || "অর্ডার করুন"}</CardTitle>
          </CardHeader>
        </Card>
        <OrderForm
          submitUrl={`/api/public/${slug}/orders`}
          onSuccess={() => setDone(true)}
        />
      </div>
    </div>
  );
}
