"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/utils";

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await apiFetch("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ ...form, locale: "bn" }),
    });
    setLoading(false);
    if (!res.success) {
      toast.error(res.error.message);
      return;
    }
    router.push("/setup");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>অ্যাকাউন্ট খুলুন</CardTitle>
          <CardDescription>৩০টি অর্ডার/মাস ফ্রি</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { id: "name", label: "নাম", type: "text" },
              { id: "email", label: "ইমেইল", type: "email" },
              { id: "password", label: "পাসওয়ার্ড (৮+ অক্ষর)", type: "password" },
              { id: "phone", label: "ফোন (ঐচ্ছিক)", type: "tel" },
            ].map(({ id, label, type }) => (
              <div key={id} className="space-y-2">
                <Label htmlFor={id}>{label}</Label>
                <Input
                  id={id}
                  type={type}
                  required={id !== "phone"}
                  minLength={id === "password" ? 8 : undefined}
                  value={form[id as keyof typeof form]}
                  onChange={(e) => setForm((p) => ({ ...p, [id]: e.target.value }))}
                />
              </div>
            ))}
            <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={loading}>
              {loading ? "লোড হচ্ছে..." : "শুরু করুন"}
            </Button>
          </form>
          <p className="mt-4 text-center text-sm text-slate-500">
            ইতিমধ্যে অ্যাকাউন্ট আছে?{" "}
            <Link href="/login" className="text-emerald-600 hover:underline">
              সাইন ইন
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
