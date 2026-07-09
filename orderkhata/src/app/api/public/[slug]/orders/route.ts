import { prisma } from "@/lib/prisma";
import { jsonOk, jsonError, parseJsonBody } from "@/lib/api";
import { parseBody, publicOrderSchema, normalizeBdPhone } from "@/lib/validation";
import {
  stringifyOrderItems,
  computeTotalFromItems,
  derivePaymentStatus,
  serializeOrder,
} from "@/lib/orders";
import { assertCanCreateOrder } from "@/lib/order-service";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { AppError } from "@/lib/errors";

type Params = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const { slug } = await params;
    const shop = await prisma.shop.findUnique({ where: { slug } });
    if (!shop || !shop.publicFormEnabled) {
      throw new AppError("NOT_FOUND", "Shop not found", 404);
    }
    return jsonOk({
      shop: {
        name: shop.name,
        slug: shop.slug,
        defaultDeliveryCharge: shop.defaultDeliveryCharge,
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request, { params }: Params) {
  try {
    const { slug } = await params;
    rateLimit(`public-order:${getClientIp(request)}:${slug}`, 10, 60_000);

    const shop = await prisma.shop.findUnique({ where: { slug } });
    if (!shop || !shop.publicFormEnabled) {
      throw new AppError("NOT_FOUND", "Shop not found", 404);
    }

    await assertCanCreateOrder(shop.id);
    const body = parseBody(publicOrderSchema, await parseJsonBody(request));

    const computedTotal = computeTotalFromItems(body.items);
    const delivery = shop.defaultDeliveryCharge;
    const totalAmount = (body.totalAmount ?? computedTotal) + delivery;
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
        source: "PUBLIC_FORM",
      },
    });

    await prisma.orderEvent.create({
      data: {
        orderId: order.id,
        action: "CREATED",
        payload: JSON.stringify({ source: "PUBLIC_FORM" }),
      },
    });

    return jsonOk({ order: serializeOrder(order) }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
