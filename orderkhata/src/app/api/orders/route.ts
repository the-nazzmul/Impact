import { prisma } from "@/lib/prisma";
import { jsonOk, jsonError, parseJsonBody } from "@/lib/api";
import { requireShop } from "@/lib/auth";
import {
  parseBody,
  orderCreateSchema,
  orderQuerySchema,
  normalizeBdPhone,
} from "@/lib/validation";
import {
  stringifyOrderItems,
  computeTotalFromItems,
  derivePaymentStatus,
  serializeOrder,
} from "@/lib/orders";
import { assertCanCreateOrder, buildDateFilter } from "@/lib/order-service";
import type { Prisma } from "@/generated/prisma/client";

export async function GET(request: Request) {
  try {
    const { shop } = await requireShop();
    const { searchParams } = new URL(request.url);
    const query = parseBody(orderQuerySchema, Object.fromEntries(searchParams));

    const where: Prisma.OrderWhereInput = {
      shopId: shop.id,
      deletedAt: null,
      ...buildDateFilter(query.date),
    };

    if (query.status && query.status !== "ALL") {
      where.status = query.status;
    }

    if (query.payment === "DUE") {
      where.paymentStatus = { in: ["UNPAID", "PARTIAL"] };
      where.status = { not: "CANCELLED" };
    } else if (query.payment && query.payment !== "ALL") {
      where.paymentStatus = query.payment;
    }

    if (query.q) {
      const phone = normalizeBdPhone(query.q);
      where.OR = [
        { customerName: { contains: query.q } },
        { customerPhone: { contains: phone } },
        { notes: { contains: query.q } },
      ];
    }

    const skip = (query.page - 1) * query.limit;
    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: query.limit,
      }),
      prisma.order.count({ where }),
    ]);

    return jsonOk({
      orders: orders.map(serializeOrder),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const { shop } = await requireShop();
    await assertCanCreateOrder(shop.id);
    const body = parseBody(orderCreateSchema, await parseJsonBody(request));

    const computedTotal = computeTotalFromItems(body.items);
    const totalAmount = body.totalAmount ?? computedTotal;
    const advancePaid = body.advancePaid;
    const paymentStatus = derivePaymentStatus(totalAmount, advancePaid);

    const order = await prisma.order.create({
      data: {
        shopId: shop.id,
        customerName: body.customerName,
        customerPhone: normalizeBdPhone(body.customerPhone),
        customerAddress: body.customerAddress ?? null,
        items: stringifyOrderItems(body.items),
        totalAmount,
        advancePaid,
        paymentMethod: body.paymentMethod,
        paymentStatus,
        notes: body.notes ?? null,
        courierName: body.courierName ?? null,
        trackingNumber: body.trackingNumber ?? null,
        source: "MANUAL",
      },
    });

    await prisma.orderEvent.create({
      data: {
        orderId: order.id,
        action: "CREATED",
        payload: JSON.stringify({ source: "MANUAL" }),
      },
    });

    return jsonOk({ order: serializeOrder(order) }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
