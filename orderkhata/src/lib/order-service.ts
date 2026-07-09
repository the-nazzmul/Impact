import { startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from "date-fns";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getMonthlyOrderLimit, isPlanActive } from "@/lib/plans";
import { AppError } from "@/lib/errors";

export async function assertCanCreateOrder(shopId: string) {
  const shop = await prisma.shop.findUniqueOrThrow({ where: { id: shopId } });
  const limit = getMonthlyOrderLimit(shop.plan);
  if (limit === null) return;
  if (!isPlanActive(shop.planExpiresAt)) {
    throw new AppError("PLAN_LIMIT", "Your plan has expired. Please renew.", 403);
  }

  const now = new Date();
  const count = await prisma.order.count({
    where: {
      shopId,
      deletedAt: null,
      createdAt: { gte: startOfMonth(now), lte: endOfMonth(now) },
    },
  });

  if (count >= limit) {
    throw new AppError(
      "PLAN_LIMIT",
      `Monthly order limit reached (${limit}). Upgrade your plan to add more orders.`,
      403,
      { limit, used: count },
    );
  }
}

export function buildDateFilter(date: "today" | "week" | "month" | "all"): Prisma.OrderWhereInput {
  if (date === "all") return {};
  const now = new Date();
  if (date === "today") {
    return { createdAt: { gte: startOfDay(now), lte: endOfDay(now) } };
  }
  if (date === "week") {
    return { createdAt: { gte: startOfWeek(now), lte: endOfWeek(now) } };
  }
  return { createdAt: { gte: startOfMonth(now), lte: endOfMonth(now) } };
}

export async function getDashboardStats(shopId: string) {
  const now = new Date();
  const todayFilter = { gte: startOfDay(now), lte: endOfDay(now) };
  const baseWhere = { shopId, deletedAt: null };

  const [todayCount, dueOrders, toShipCount, dueAmountAgg] = await Promise.all([
    prisma.order.count({ where: { ...baseWhere, createdAt: todayFilter } }),
    prisma.order.count({
      where: {
        ...baseWhere,
        paymentStatus: { in: ["UNPAID", "PARTIAL"] },
        status: { not: "CANCELLED" },
      },
    }),
    prisma.order.count({
      where: {
        ...baseWhere,
        status: { in: ["NEW", "PACKED"] },
      },
    }),
    prisma.order.findMany({
      where: {
        ...baseWhere,
        paymentStatus: { in: ["UNPAID", "PARTIAL"] },
        status: { not: "CANCELLED" },
      },
      select: { totalAmount: true, advancePaid: true },
    }),
  ]);

  const dueAmount = dueAmountAgg.reduce(
    (sum, o) => sum + Math.max(0, o.totalAmount - o.advancePaid),
    0,
  );

  return { todayCount, dueOrders, toShipCount, dueAmount };
}
