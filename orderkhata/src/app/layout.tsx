import { AuthProvider } from "@/components/providers/auth-provider";
import { LocaleProvider } from "@/components/providers/locale-provider";
import { Toaster } from "@/components/ui/sonner";
import type { Metadata, Viewport } from "next";
import { Noto_Sans_Bengali, Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const notoBengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  variable: "--font-bengali",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "OrderKhata — WhatsApp Shop Order Tracker",
  description: "Track orders, payments, and deliveries for Facebook & WhatsApp shops in Bangladesh",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0d9488",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={`${geist.variable} ${notoBengali.variable} h-full`}>
      <body className="min-h-full bg-slate-100 font-sans text-slate-900 antialiased">
        <AuthProvider>
          <LocaleProvider>
            {children}
            <Toaster richColors position="top-center" />
          </LocaleProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
