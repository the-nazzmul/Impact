import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BookOpen, Menu, X } from "lucide-react";

const nav = [
  { href: "#features", label: "সুবিধা" },
  { href: "#how", label: "কিভাবে কাজ করে" },
  { href: "#pricing", label: "দাম" },
  { href: "#faq", label: "প্রশ্নোত্তর" },
];

export function LandingNav() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/20 bg-white/80 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-lg font-bold text-white shadow-md shadow-teal-600/30">
            O
          </span>
          <span className="text-xl font-bold text-slate-900">OrderKhata</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-teal-700"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button variant="ghost" className="hidden sm:inline-flex" asChild>
            <Link href="/login">সাইন ইন</Link>
          </Button>
          <Button className="bg-teal-600 shadow-md shadow-teal-600/25 hover:bg-teal-700" asChild>
            <Link href="/register">ফ্রি শুরু করুন</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

export function LandingFooter() {
  return (
    <footer className="border-t bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-sm font-bold text-white">
              O
            </span>
            <span className="font-semibold text-white">OrderKhata</span>
          </div>
          <p className="text-center text-sm">
            বাংলাদেশের ফেসবুক ও হোয়াটসঅ্যাপ শপের জন্য তৈরি
          </p>
          <div className="flex gap-4 text-sm">
            <Link href="/login" className="hover:text-white">
              সাইন ইন
            </Link>
            <Link href="/register" className="hover:text-white">
              অ্যাকাউন্ট খুলুন
            </Link>
          </div>
        </div>
        <p className="mt-8 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} OrderKhata. সব অধিকার সংরক্ষিত।
        </p>
      </div>
    </footer>
  );
}
