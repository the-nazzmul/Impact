import { prisma } from "@/lib/prisma";
import { jsonOk, jsonError, parseJsonBody } from "@/lib/api";
import { hashPassword, createSession, uniqueSlug } from "@/lib/auth";
import { parseBody, registerSchema } from "@/lib/validation";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { AppError } from "@/lib/errors";

export async function POST(request: Request) {
  try {
    rateLimit(`register:${getClientIp(request)}`, 5, 60_000);
    const body = parseBody(registerSchema, await parseJsonBody(request));
    const existing = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } });
    if (existing) {
      throw new AppError("CONFLICT", "An account with this email already exists", 409);
    }

    const passwordHash = await hashPassword(body.password);
    const user = await prisma.user.create({
      data: {
        email: body.email.toLowerCase(),
        passwordHash,
        name: body.name,
        phone: body.phone ? body.phone : null,
        locale: body.locale,
      },
    });

    await createSession(user.id);

    return jsonOk(
      {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          locale: user.locale,
          hasShop: false,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    return jsonError(error);
  }
}
