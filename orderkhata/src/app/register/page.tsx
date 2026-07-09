"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
    <div className="flex min-h-screen flex-col bg-slate-50">
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-12">
        <Link href="/" className="mb-8 flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-lg font-bold text-white shadow-md">
            O
          </span>
          <span className="text-xl font-bold text-slate-900">OrderKhata</span>
        </Link>

        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg shadow-slate-200/50">
          <h1 className="text-2xl font-bold text-slate-900">অ্যাকাউন্ট খুলুন</h1>
          <p className="mt-1 text-slate-500">৩০টি অর্ডার সম্পূর্ণ ফ্রি</p>

          <ul className="mt-4 space-y-2">
            {["কোনো ক্রেডিট কার্ড লাগবে না", "২ মিনিটে সেটআপ", "বাংলায় সহজ ইন্টারফেস"].map((t) => (
              <li key={t} className="flex items-center gap-2 text-sm text-slate-600">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                {t}
              </li>
            ))}
          </ul>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            {[
              { id: "name", label: "আপনার নাম", type: "text", placeholder: "রহিমা আক্তার" },
              { id: "email", label: "ইমেইল", type: "email", placeholder: "you@example.com" },
              { id: "password", label: "পাসওয়ার্ড (৮+ অক্ষর)", type: "password", placeholder: "" },
              { id: "phone", label: "ফোন (ঐচ্ছিক)", type: "tel", placeholder: "01XXXXXXXXX" },
            ].map(({ id, label, type, placeholder }) => (
              <div key={id} className="space-y-2">
                <Label htmlFor={id} className="text-base">{label}</Label>
                <Input
                  id={id}
                  type={type}
                  required={id !== "phone"}
                  minLength={id === "password" ? 8 : undefined}
                  placeholder={placeholder}
                  value={form[id as keyof typeof form]}
                  onChange={(e) => setForm((p) => ({ ...p, [id]: e.target.value }))}
                  className="h-12 text-base"
                />
              </div>
            ))}
            <Button
              type="submit"
              className="h-12 w-full bg-teal-600 text-base hover:bg-teal-700"
              disabled={loading}
            >
              {loading ? "লোড হচ্ছে..." : "ফ্রি শুরু করুন"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            ইতিমধ্যে অ্যাকাউন্ট আছে?{" "}
            <Link href="/login" className="font-medium text-teal-700 hover:underline">
              সাইন ইন
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
