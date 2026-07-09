"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Package, LayoutDashboard, Settings, LogOut, Plus } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { useLocale } from "@/components/providers/locale-provider";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { FloatingNewOrder } from "@/components/layout/floating-new-order";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const { m } = useLocale();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/dashboard", label: m("dashboard"), icon: LayoutDashboard },
    { href: "/orders", label: m("orders"), icon: Package },
    { href: "/settings", label: m("settings"), icon: Settings },
  ];

  const NavLinks = ({ onNavigate }: { onNavigate?: () => void }) => (
    <nav className="flex flex-col gap-1">
      {links.map(({ href, label, icon: Icon }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-xl px-4 py-3 text-base font-medium transition-all",
              active
                ? "bg-teal-600 text-white shadow-md shadow-teal-600/25"
                : "text-slate-600 hover:bg-slate-100",
            )}
          >
            <Icon className="h-5 w-5" />
            {label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="outline" size="icon" className="h-11 w-11" aria-label="Menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80">
                <div className="mb-8 mt-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-sm font-bold text-white">
                      O
                    </span>
                    <div>
                      <p className="font-semibold text-slate-900">{m("appName")}</p>
                      <p className="text-sm text-slate-500">{user?.shop?.name}</p>
                    </div>
                  </div>
                </div>
                <NavLinks onNavigate={() => setOpen(false)} />
                <Button
                  className="mt-6 w-full bg-teal-600 hover:bg-teal-700"
                  asChild
                  onClick={() => setOpen(false)}
                >
                  <Link href="/orders/new">
                    <Plus className="mr-2 h-4 w-4" />
                    {m("newOrder")}
                  </Link>
                </Button>
              </SheetContent>
            </Sheet>
            <Link href="/dashboard" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-xs font-bold text-white md:h-9 md:w-9">
                O
              </span>
              <span className="hidden font-semibold text-slate-900 sm:inline">{m("appName")}</span>
            </Link>
          </div>

          <p className="max-w-[140px] truncate text-sm font-medium text-slate-600 sm:max-w-none">
            {user?.shop?.name}
          </p>

          <div className="hidden items-center gap-2 md:flex">
            <Button className="bg-teal-600 hover:bg-teal-700" size="sm" asChild>
              <Link href="/orders/new">
                <Plus className="mr-1 h-4 w-4" />
                {m("newOrder")}
              </Link>
            </Button>
            <Button variant="ghost" size="sm" onClick={() => void logout()}>
              <LogOut className="mr-1 h-4 w-4" />
              {m("signOut")}
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 md:grid-cols-[240px_1fr]">
        <aside className="hidden md:block">
          <div className="sticky top-24 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
              <NavLinks />
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-slate-500"
              onClick={() => void logout()}
            >
              <LogOut className="mr-2 h-4 w-4" />
              {m("signOut")}
            </Button>
          </div>
        </aside>
        <main className="page-enter min-w-0 pb-20 md:pb-6">{children}</main>
      </div>

      <FloatingNewOrder />
    </div>
  );
}
