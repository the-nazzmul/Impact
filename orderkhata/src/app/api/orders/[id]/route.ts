import { prisma } from "@/lib/prisma";
import { jsonOk, jsonError, parseJsonBody } from "@/lib/api";
import { requireShop } from "@/lib/auth";
import { parseBody, orderUpdateSchema, normalizeBdPhone } from "@/lib/validation";
import {
  stringifyOrderItems,
  computeTotalFromItems,
  derivePaymentStatus,
  serializeOrder,
  canTransition,
  parseOrderItems,
} from "@/lib/orders";
import { AppError } from "@/lib/errors";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const { shop } = await requireShop();
    const { id } = await params;
    const order = await prisma.order.findFirst({
      where: { id, shopId: shop.id, deletedAt: null },
    });
    if (!order) throw new AppError("NOT_FOUND", "Order not found", 404);
    return jsonOk({ order: serializeOrder(order) });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { shop } = await requireShop();
    const { id } = await params;
    const body = parseBody(orderUpdateSchema, await parseJsonBody(request));

    const existing = await prisma.order.findFirst({
      where: { id, shopId: shop.id, deletedAt: null },
    });
    if (!existing) throw new AppError("NOT_FOUND", "Order not found", 404);
    if (existing.version !== body.version) {
      throw new AppError(
        "CONFLICT",
        "This order was updated by someone else. Please refresh and try again.",
        409,
        { currentVersion: existing.version },
      );
    }

    if (body.status && !canTransition(existing.status, body.status)) {
      throw new AppError(
        "VALIDATION_ERROR",
        `Cannot change status from ${existing.status} to ${body.status}`,
        400,
      );
    }

    const items = body.items ?? parseOrderItems(existing.items);
    const totalAmount =
      body.totalAmount ?? (computeTotalFromItems(items) || existing.totalAmount);
    const advancePaid = body.advancePaid ?? existing.advancePaid;

    if (advancePaid > totalAmount) {
      throw new AppError("VALIDATION_ERROR", "Advance cannot exceed total amount", 400);
    }

    const updated = await prisma.order.update({
      where: { id: existing.id },
      data: {
        customerName: body.customerName,
        customerPhone: body.customerPhone ? normalizeBdPhone(body.customerPhone) : undefined,
        customerAddress: body.customerAddress,
        items: body.items ? stringifyOrderItems(body.items) : undefined,
        totalAmount,
        advancePaid,
        paymentMethod: body.paymentMethod,
        paymentStatus: derivePaymentStatus(totalAmount, advancePaid),
        status: body.status,
        notes: body.notes,
        courierName: body.courierName,
        trackingNumber: body.trackingNumber,
        version: { increment: 1 },
      },
    });

    await prisma.orderEvent.create({
      data: {
        orderId: updated.id,
        action: "UPDATED",
        payload: JSON.stringify({ fields: Object.keys(body).filter((k) => k !== "version") }),
      },
    });

    return jsonOk({ order: serializeOrder(updated) });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { shop } = await requireShop();
    const { id } = await params;
    const existing = await prisma.order.findFirst({
      where: { id, shopId: shop.id, deletedAt: null },
    });
    if (!existing) throw new AppError("NOT_FOUND", "Order not found", 404);

    const updated = await prisma.order.update({
      where: { id },
      data: { deletedAt: new Date(), version: { increment: 1 } },
    });

    await prisma.orderEvent.create({
      data: { orderId: id, action: "DELETED" },
    });

    return jsonOk({ order: serializeOrder(updated) });
  } catch (error) {
    return jsonError(error);
  }
}
