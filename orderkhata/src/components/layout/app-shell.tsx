"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Package, LayoutDashboard, Settings, LogOut } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { useLocale } from "@/components/providers/locale-provider";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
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
      {links.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          onClick={onNavigate}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
            pathname.startsWith(href)
              ? "bg-emerald-100 text-emerald-900"
              : "text-slate-600 hover:bg-slate-100",
          )}
        >
          <Icon className="h-4 w-4" />
          {label}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-40 border-b bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="outline" size="icon" aria-label="Menu">
                  <Menu className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72">
                <div className="mb-6 mt-2">
                  <p className="font-semibold text-emerald-700">{m("appName")}</p>
                  <p className="text-xs text-slate-500">{user?.shop?.name}</p>
                </div>
                <NavLinks onNavigate={() => setOpen(false)} />
              </SheetContent>
            </Sheet>
            <Link href="/dashboard" className="font-semibold text-emerald-700">
              {m("appName")}
            </Link>
          </div>
          <div className="hidden items-center gap-2 md:flex">
            <span className="text-sm text-slate-500">{user?.shop?.name}</span>
            <Button variant="ghost" size="sm" onClick={() => void logout()}>
              <LogOut className="mr-1 h-4 w-4" />
              {m("signOut")}
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 md:grid-cols-[220px_1fr]">
        <aside className="hidden md:block">
          <div className="sticky top-20 rounded-xl border bg-white p-3 shadow-sm">
            <NavLinks />
            <Button
              variant="ghost"
              size="sm"
              className="mt-4 w-full justify-start"
              onClick={() => void logout()}
            >
              <LogOut className="mr-2 h-4 w-4" />
              {m("signOut")}
            </Button>
          </div>
        </aside>
        <main>{children}</main>
      </div>
    </div>
  );
}
