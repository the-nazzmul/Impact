import type { Plan } from "@/generated/prisma/client";

export const PLAN_LIMITS: Record<Plan, number | null> = {
  FREE: 30,
  STARTER: 300,
  PRO: null,
};

export const PLAN_PRICES_BDT: Record<Plan, number> = {
  FREE: 0,
  STARTER: 499,
  PRO: 999,
};

export function getMonthlyOrderLimit(plan: Plan): number | null {
  return PLAN_LIMITS[plan];
}

export function isPlanActive(planExpiresAt: Date | null | undefined): boolean {
  if (!planExpiresAt) return true;
  return planExpiresAt > new Date();
}
