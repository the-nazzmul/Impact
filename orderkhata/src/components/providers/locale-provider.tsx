"use client";

import { createContext, useContext } from "react";
import { t, type Locale, type MessageKey } from "@/lib/i18n";
import { useAuth } from "@/components/providers/auth-provider";

type LocaleContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  m: (key: MessageKey) => string;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const locale: Locale = user?.locale ?? "bn";

  const setLocale = (_locale: Locale) => {
    // locale is tied to user profile for now
  };

  return (
    <LocaleContext.Provider
      value={{
        locale,
        setLocale,
        m: (key) => t(locale, key),
      }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used within LocaleProvider");
  return ctx;
}
