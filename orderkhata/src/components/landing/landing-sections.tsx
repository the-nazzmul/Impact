import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  MessageCircle,
  Smartphone,
  Banknote,
  Truck,
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from "lucide-react";

export function LandingHero() {
  return (
    <section className="relative overflow-hidden">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-24 right-0 h-96 w-96 rounded-full bg-teal-200/40 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-80 w-80 rounded-full bg-amber-200/30 blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-20 pt-12 sm:px-6 sm:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          {/* Copy */}
          <div className="text-center lg:text-left">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-4 py-1.5 text-sm font-medium text-teal-800">
              <Sparkles className="h-4 w-4" />
              বাংলাদেশের অনলাইন শপের জন্য
            </div>

            <h1 className="text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem]">
              চ্যাটে হারানো অর্ডার,
              <span className="text-gradient"> আর নয়</span>
            </h1>

            <p className="mt-6 text-lg leading-relaxed text-slate-600 sm:text-xl">
              কে পেমেন্ট করেছে, কোন পার্সেল যাবে, কত টাকা বাকি — সব এক জায়গায়।
              কোনো টেকনিক্যাল জ্ঞান লাগবে না।
            </p>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <Button
                size="lg"
                className="h-14 bg-teal-600 px-8 text-base shadow-lg shadow-teal-600/30 hover:bg-teal-700"
                asChild
              >
                <Link href="/register">
                  ফ্রি অ্যাকাউন্ট খুলুন
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="h-14 text-base" asChild>
                <a href="#how">কিভাবে কাজ করে</a>
              </Button>
            </div>

            <p className="mt-4 text-sm text-slate-500">
              ✓ ৩০টি অর্ডার ফ্রি &nbsp; ✓ কোনো ক্রেডিট কার্ড লাগবে না
            </p>
          </div>

          {/* Phone mockup */}
          <div className="relative mx-auto w-full max-w-sm lg:max-w-none">
            <div className="rounded-[2rem] border-8 border-slate-900 bg-slate-900 p-2 shadow-2xl shadow-slate-900/20">
              <div className="overflow-hidden rounded-[1.5rem] bg-slate-50">
                {/* Status bar */}
                <div className="bg-teal-600 px-4 py-3 text-white">
                  <p className="text-xs opacity-80">আজকের সারাংশ</p>
                  <p className="text-lg font-semibold">রহিমা ব্যুটি শপ</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2 p-4">
                  {[
                    { label: "আজ", value: "১২", color: "bg-blue-50 text-blue-700" },
                    { label: "বাকি", value: "৳৮,৪০০", color: "bg-amber-50 text-amber-700" },
                    { label: "পাঠাতে", value: "৬", color: "bg-teal-50 text-teal-700" },
                  ].map((s) => (
                    <div key={s.label} className={`rounded-xl p-3 text-center ${s.color}`}>
                      <p className="text-lg font-bold">{s.value}</p>
                      <p className="text-xs">{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* Sample orders */}
                <div className="space-y-2 px-4 pb-4">
                  {[
                    { name: "ফাতেমা আক্তার", amount: "৳১,২০০", status: "নতুন", paid: false },
                    { name: "সুমাইয়া খাতুন", amount: "৳৮৫০", status: "প্যাক করা", paid: true },
                    { name: "নাজমা বেগম", amount: "৳২,১০০", status: "বাকি ৳৫০০", paid: false },
                  ].map((o) => (
                    <div
                      key={o.name}
                      className="flex items-center justify-between rounded-xl border bg-white p-3 shadow-sm"
                    >
                      <div>
                        <p className="font-medium text-slate-900">{o.name}</p>
                        <p className="text-sm text-slate-500">{o.amount}</p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          o.paid ? "bg-teal-100 text-teal-800" : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {o.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Floating badges */}
            <div className="absolute -left-4 top-1/4 hidden rounded-xl border bg-white p-3 shadow-lg sm:block">
              <div className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-green-600" />
                <span className="text-sm font-medium">WhatsApp মেসেজ</span>
              </div>
            </div>
            <div className="absolute -right-4 bottom-1/4 hidden rounded-xl border bg-white p-3 shadow-lg sm:block">
              <div className="flex items-center gap-2">
                <Banknote className="h-5 w-5 text-pink-600" />
                <span className="text-sm font-medium">bKash ট্র্যাক</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function LandingFeatures() {
  const features = [
    {
      icon: Smartphone,
      title: "সহজ অর্ডার এন্ট্রি",
      desc: "নাম, ফোন, আইটেম — ৩০ সেকেন্ডে অর্ডার লিখুন। খাতা বা এক্সেলের ঝামেলা নেই।",
      color: "bg-blue-100 text-blue-600",
    },
    {
      icon: Banknote,
      title: "পেমেন্ট ট্র্যাক",
      desc: "bKash, Nagad, COD — কে কত দিয়েছে, কত বাকি, স্ক্রিনশটসহ সব রেকর্ড।",
      color: "bg-pink-100 text-pink-600",
    },
    {
      icon: Truck,
      title: "ডেলিভারি স্ট্যাটাস",
      desc: "নতুন → প্যাক → পাঠানো → ডেলিভারি। এক ক্লিকে স্ট্যাটাস বদলান।",
      color: "bg-teal-100 text-teal-600",
    },
    {
      icon: MessageCircle,
      title: "WhatsApp মেসেজ",
      desc: "অর্ডার কনফার্ম, পেমেন্ট রিমাইন্ডার — রেডি মেসেজ কপি করে পাঠান।",
      color: "bg-green-100 text-green-600",
    },
    {
      icon: CheckCircle2,
      title: "কাস্টমার ফর্ম",
      desc: "একটা লিংক শেয়ার করুন, কাস্টমার নিজেই অর্ডার দেবে।",
      color: "bg-amber-100 text-amber-600",
    },
    {
      icon: Sparkles,
      title: "বাংলায় সবকিছু",
      desc: "বড় বাটন, সহজ ভাষা। ফোনেই সব কাজ হয়ে যায়।",
      color: "bg-purple-100 text-purple-600",
    },
  ];

  return (
    <section id="features" className="bg-white py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            যা যা পাবেন
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
            ছোট অনলাইন ব্যবসার জন্য প্রয়োজনীয় সবকিছু — কমplicated নয়
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="card-hover rounded-2xl border border-slate-100 bg-slate-50/50 p-6"
            >
              <div className={`mb-4 inline-flex rounded-xl p-3 ${f.color}`}>
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">{f.title}</h3>
              <p className="mt-2 text-slate-600 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function LandingHowItWorks() {
  const steps = [
    { step: "১", title: "অ্যাকাউন্ট খুলুন", desc: "ইমেইল আর পাসওয়ার্ড দিয়ে ১ মিনিটে" },
    { step: "২", title: "শপ সেটআপ", desc: "শপের নাম, bKash নম্বর দিন" },
    { step: "৩", title: "অর্ডার লিখুন", desc: "প্রতিটা অর্ডার এন্ট্রি করুন" },
    { step: "৪", title: "ট্র্যাক করুন", desc: "পেমেন্ট, পার্সেল, মেসেজ — সব এক জায়গায়" },
  ];

  return (
    <section id="how" className="py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            কিভাবে কাজ করে?
          </h2>
          <p className="mt-4 text-lg text-slate-600">মাত্র ৪ ধাপ — খুব সহজ</p>
        </div>

        <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <div key={s.step} className="relative text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-600 text-xl font-bold text-white shadow-lg shadow-teal-600/30">
                {s.step}
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">{s.title}</h3>
              <p className="mt-2 text-slate-600">{s.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 text-center">
          <Button size="lg" className="h-14 bg-teal-600 px-10 text-base hover:bg-teal-700" asChild>
            <Link href="/register">এখনই শুরু করুন — ফ্রি</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

export function LandingPricing() {
  const plans = [
    {
      name: "ফ্রি",
      price: "৳০",
      period: "/মাস",
      desc: "শুরু করার জন্য",
      features: ["৩০ অর্ডার/মাস", "WhatsApp মেসেজ", "পাবলিক অর্ডার ফর্ম", "বাংলা ইন্টারফেস"],
      cta: "ফ্রি শুরু",
      highlight: false,
    },
    {
      name: "স্টার্টার",
      price: "৳৪৯৯",
      period: "/মাস",
      desc: "বড় শপের জন্য",
      features: ["৩০০ অর্ডার/মাস", "সব ফ্রি ফিচার", "CSV এক্সপোর্ট", "অগ্রাধিকার সাপোর্ট"],
      cta: "স্টার্টার নিন",
      highlight: true,
    },
    {
      name: "প্রো",
      price: "৳৯৯৯",
      period: "/মাস",
      desc: "আনলিমিটেড",
      features: ["আনলিমিটেড অর্ডার", "সব স্টার্টার ফিচার", "মাল্টি-স্টাফ (শীঘ্রই)", "ডেডিকেটেড সাপোর্ট"],
      cta: "প্রো নিন",
      highlight: false,
    },
  ];

  return (
    <section id="pricing" className="bg-white py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">দাম</h2>
          <p className="mt-4 text-lg text-slate-600">সব প্ল্যানে ২ মাস ফ্রি ট্রায়াল</p>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-3">
          {plans.map((p) => (
            <div
              key={p.name}
              className={`relative rounded-2xl border p-8 ${
                p.highlight
                  ? "border-teal-500 bg-teal-50 shadow-xl shadow-teal-600/10"
                  : "border-slate-200 bg-white"
              }`}
            >
              {p.highlight && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-teal-600 px-4 py-1 text-xs font-semibold text-white">
                  জনপ্রিয়
                </span>
              )}
              <h3 className="text-xl font-bold text-slate-900">{p.name}</h3>
              <p className="text-sm text-slate-500">{p.desc}</p>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-bold text-slate-900">{p.price}</span>
                <span className="text-slate-500">{p.period}</span>
              </div>
              <ul className="mt-6 space-y-3">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-slate-600">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                className={`mt-8 w-full h-12 ${p.highlight ? "bg-teal-600 hover:bg-teal-700" : ""}`}
                variant={p.highlight ? "default" : "outline"}
                asChild
              >
                <Link href="/register">{p.cta}</Link>
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function LandingFaq() {
  const faqs = [
    {
      q: "কম্পিউটার লাগবে?",
      a: "না। শুধু স্মার্টফোনেই সব কাজ হয়।",
    },
    {
      q: "WhatsApp এর সাথে কানেক্ট হয়?",
      a: "হ্যাঁ — রেডি মেসেজ কপি করে WhatsApp এ পাঠাতে পারবেন। অটো-সেন্ড শীঘ্রই আসছে।",
    },
    {
      q: "ডেটা নিরাপদ?",
      a: "হ্যাঁ। শুধু আপনার অ্যাকাউন্ট থেকে আপনার শপের ডেটা দেখা যায়।",
    },
    {
      q: "কিভাবে পেমেন্ট করব?",
      a: "bKash দিয়ে মাসিক সাবস্ক্রিপশন। ফ্রি প্ল্যানে শুরু করুন, পরে আপগ্রেড করুন।",
    },
  ];

  return (
    <section id="faq" className="py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <h2 className="text-center text-3xl font-bold text-slate-900 sm:text-4xl">
          সাধারণ প্রশ্ন
        </h2>
        <div className="mt-12 space-y-4">
          {faqs.map((f) => (
            <details
              key={f.q}
              className="group rounded-2xl border border-slate-200 bg-white p-5 open:shadow-md"
            >
              <summary className="cursor-pointer list-none font-semibold text-slate-900 marker:hidden">
                <span className="flex items-center justify-between">
                  {f.q}
                  <span className="text-teal-600 transition-transform group-open:rotate-45">+</span>
                </span>
              </summary>
              <p className="mt-3 text-slate-600 leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function LandingCta() {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="rounded-3xl bg-gradient-to-br from-teal-600 to-teal-800 px-8 py-14 text-center text-white shadow-2xl shadow-teal-600/30">
          <h2 className="text-3xl font-bold sm:text-4xl">
            আজই শুরু করুন — ফ্রি
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-teal-100">
            ৩০টি অর্ডার ফ্রি। ক্রেডিট কার্ড লাগবে না। ২ মিনিটে সেটআপ।
          </p>
          <Button
            size="lg"
            className="mt-8 h-14 bg-white px-10 text-base text-teal-700 hover:bg-teal-50"
            asChild
          >
            <Link href="/register">
              অ্যাকাউন্ট খুলুন
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
