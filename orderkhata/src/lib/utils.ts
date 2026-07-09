import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBdt(amount: number) {
  return `৳${amount.toLocaleString("en-BD")}`;
}

export async function apiFetch<T>(
  url: string,
  options?: RequestInit,
): Promise<{ success: true; data: T } | { success: false; error: { code: string; message: string; details?: unknown } }> {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });
  return res.json();
}
