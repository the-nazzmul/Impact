import { prisma } from "@/lib/prisma";
import { jsonOk, jsonError } from "@/lib/api";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return jsonOk({ status: "ready", database: "connected" });
  } catch (error) {
    return jsonError(error);
  }
}
