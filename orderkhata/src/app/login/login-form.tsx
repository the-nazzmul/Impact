"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/utils";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/dashboard";
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await apiFetch<{ user: { hasShop: boolean } }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setLoading(false);
    if (!res.success) {
      toast.error(res.error.message);
      return;
    }
    router.push(res.data.user.hasShop ? next : "/setup");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-12">
        <Link href="/" className="mb-8 flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-lg font-bold text-white shadow-md">
            O
          </span>
          <span className="text-xl font-bold text-slate-900">OrderKhata</span>
        </Link>

        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg shadow-slate-200/50">
          <h1 className="text-2xl font-bold text-slate-900">সাইন ইন</h1>
          <p className="mt-1 text-slate-500">আপনার শপে ফিরে যান</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-base">ইমেইল</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-12 text-base"
                placeholder="you@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-base">পাসওয়ার্ড</Label>
              <Input
                id="password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 text-base"
              />
            </div>
            <Button
              type="submit"
              className="h-12 w-full bg-teal-600 text-base hover:bg-teal-700"
              disabled={loading}
            >
              {loading ? "লোড হচ্ছে..." : "সাইন ইন"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            অ্যাকাউন্ট নেই?{" "}
            <Link href="/register" className="font-medium text-teal-700 hover:underline">
              ফ্রি খুলুন
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
