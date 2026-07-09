import { NextResponse } from "next/server";
import { requireShop } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { jsonError } from "@/lib/api";
import { AppError } from "@/lib/errors";
import {
  savePaymentScreenshot,
  deletePaymentScreenshot,
  readPaymentScreenshot,
  getScreenshotMime,
} from "@/lib/uploads";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  try {
    const { shop } = await requireShop();
    const { id } = await params;

    const order = await prisma.order.findFirst({
      where: { id, shopId: shop.id, deletedAt: null },
    });
    if (!order) throw new AppError("NOT_FOUND", "অর্ডার পাওয়া যায়নি", 404);

    const formData = await request.formData();
    const file = formData.get("screenshot");
    const transactionId = formData.get("transactionId");

    if (!(file instanceof File) || file.size === 0) {
      throw new AppError("VALIDATION_ERROR", "পেমেন্টের স্ক্রিনশট আপলোড করুন", 400);
    }

    if (order.paymentScreenshotPath) {
      await deletePaymentScreenshot(order.paymentScreenshotPath);
    }

    const screenshotPath = await savePaymentScreenshot(shop.id, order.id, file);

    const updated = await prisma.order.update({
      where: { id: order.id },
      data: {
        paymentScreenshotPath: screenshotPath,
        paymentTransactionId:
          typeof transactionId === "string" && transactionId.trim()
            ? transactionId.trim().slice(0, 80)
            : order.paymentTransactionId,
        version: { increment: 1 },
      },
    });

    await prisma.orderEvent.create({
      data: {
        orderId: order.id,
        action: "PAYMENT_SCREENSHOT_UPLOADED",
        payload: JSON.stringify({ transactionId: updated.paymentTransactionId }),
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        order: {
          id: updated.id,
          paymentScreenshotPath: updated.paymentScreenshotPath,
          paymentTransactionId: updated.paymentTransactionId,
          version: updated.version,
        },
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function GET(_request: Request, { params }: Params) {
  try {
    const { shop } = await requireShop();
    const { id } = await params;

    const order = await prisma.order.findFirst({
      where: { id, shopId: shop.id, deletedAt: null },
      select: { paymentScreenshotPath: true },
    });
    if (!order?.paymentScreenshotPath) {
      throw new AppError("NOT_FOUND", "স্ক্রিনশট নেই", 404);
    }

    const buffer = await readPaymentScreenshot(order.paymentScreenshotPath);
    const mime = getScreenshotMime(order.paymentScreenshotPath);

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": mime,
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { shop } = await requireShop();
    const { id } = await params;

    const order = await prisma.order.findFirst({
      where: { id, shopId: shop.id, deletedAt: null },
    });
    if (!order) throw new AppError("NOT_FOUND", "অর্ডার পাওয়া যায়নি", 404);

    await deletePaymentScreenshot(order.paymentScreenshotPath);

    await prisma.order.update({
      where: { id },
      data: {
        paymentScreenshotPath: null,
        version: { increment: 1 },
      },
    });

    return NextResponse.json({ success: true, data: { deleted: true } });
  } catch (error) {
    return jsonError(error);
  }
}
