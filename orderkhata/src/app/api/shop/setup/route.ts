import { prisma } from "@/lib/prisma";
import { jsonOk, jsonError, parseJsonBody } from "@/lib/api";
import { requireUser, uniqueSlug } from "@/lib/auth";
import { parseBody, shopSetupSchema } from "@/lib/validation";
import { AppError } from "@/lib/errors";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    if (user.shop) {
      throw new AppError("CONFLICT", "Shop already exists", 409);
    }

    const body = parseBody(shopSetupSchema, await parseJsonBody(request));
    const slug = body.slug ?? (await uniqueSlug(body.name));
    const slugTaken = await prisma.shop.findUnique({ where: { slug } });
    if (slugTaken) {
      throw new AppError("CONFLICT", "This shop link is already taken", 409);
    }

    const shop = await prisma.shop.create({
      data: {
        userId: user.id,
        name: body.name,
        slug,
        bkashNumber: body.bkashNumber ?? null,
        nagadNumber: body.nagadNumber ?? null,
        defaultDeliveryCharge: body.defaultDeliveryCharge,
        publicFormEnabled: body.publicFormEnabled,
      },
    });

    return jsonOk({ shop }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
