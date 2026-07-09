import { prisma } from "@/lib/prisma";
import { jsonOk, jsonError, parseJsonBody } from "@/lib/api";
import { requireShop } from "@/lib/auth";
import { parseBody, shopUpdateSchema } from "@/lib/validation";
import { AppError } from "@/lib/errors";

export async function PATCH(request: Request) {
  try {
    const { shop } = await requireShop();
    const body = parseBody(shopUpdateSchema, await parseJsonBody(request));

    if (body.slug && body.slug !== shop.slug) {
      const slugTaken = await prisma.shop.findUnique({ where: { slug: body.slug } });
      if (slugTaken) {
        throw new AppError("CONFLICT", "This shop link is already taken", 409);
      }
    }

    const updated = await prisma.shop.update({
      where: { id: shop.id },
      data: {
        name: body.name,
        slug: body.slug,
        bkashNumber: body.bkashNumber,
        nagadNumber: body.nagadNumber,
        defaultDeliveryCharge: body.defaultDeliveryCharge,
        publicFormEnabled: body.publicFormEnabled,
      },
    });

    return jsonOk({ shop: updated });
  } catch (error) {
    return jsonError(error);
  }
}
