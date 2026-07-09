import { prisma } from "@/lib/prisma";
import { jsonOk, jsonError, parseJsonBody } from "@/lib/api";
import { verifyPassword, createSession } from "@/lib/auth";
import { parseBody, loginSchema } from "@/lib/validation";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { AppError } from "@/lib/errors";

export async function POST(request: Request) {
  try {
    rateLimit(`login:${getClientIp(request)}`, 10, 60_000);
    const body = parseBody(loginSchema, await parseJsonBody(request));
    const user = await prisma.user.findUnique({
      where: { email: body.email.toLowerCase() },
      include: { shop: true },
    });

    if (!user || !(await verifyPassword(body.password, user.passwordHash))) {
      throw new AppError("UNAUTHORIZED", "Invalid email or password", 401);
    }

    await createSession(user.id);

    return jsonOk({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        locale: user.locale,
        hasShop: Boolean(user.shop),
        shop: user.shop
          ? { id: user.shop.id, name: user.shop.name, slug: user.shop.slug, plan: user.shop.plan }
          : null,
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}
