import { NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/errors";

export function jsonOk<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ success: true, data }, init);
}

export function jsonError(error: unknown) {
  const { status, body } = toErrorResponse(error);
  return NextResponse.json(body, { status });
}

export async function parseJsonBody<T>(request: Request): Promise<T> {
  try {
    return (await request.json()) as T;
  } catch {
    throw new (await import("@/lib/errors")).AppError(
      "VALIDATION_ERROR",
      "Invalid JSON body",
      400,
    );
  }
}
