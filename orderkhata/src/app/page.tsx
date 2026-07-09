import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-6">
        <span className="text-xl font-bold text-emerald-700">OrderKhata</span>
        <div className="flex gap-2">
          <Button variant="ghost" asChild>
            <Link href="/login">সাইন ইন</Link>
          </Button>
          <Button className="bg-emerald-600 hover:bg-emerald-700" asChild>
            <Link href="/register">শুরু করুন</Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-16 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          হোয়াটসঅ্যাপ শপের
          <br />
          <span className="text-emerald-600">সব অর্ডার এক জায়গায়</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
          কে পেমেন্ট করেছে, কোন পার্সেল যাবে, কত টাকা বাকি — আর চ্যাটে হারিয়ে যাবে না।
          বাংলাদেশের ছোট অনলাইন শপের জন্য।
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700" asChild>
            <Link href="/register">ফ্রি অ্যাকাউন্ট খুলুন</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/login">ইতিমধ্যে অ্যাকাউন্ট আছে</Link>
          </Button>
        </div>

        <div className="mt-20 grid gap-6 text-left sm:grid-cols-3">
          {[
            { title: "অর্ডার ট্র্যাক", desc: "নতুন → প্যাক → পাঠানো → ডেলিভারি" },
            { title: "পেমেন্ট বাকি", desc: "bKash, Nagad, COD — কত বাকি এক নজরে" },
            { title: "WhatsApp মেসেজ", desc: "কনফার্ম ও রিমাইন্ডার এক ক্লিকে" },
          ].map((f) => (
            <div key={f.title} className="rounded-2xl border bg-white p-6 shadow-sm">
              <h3 className="font-semibold text-emerald-800">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
