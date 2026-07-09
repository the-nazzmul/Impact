import { jsonOk, jsonError } from "@/lib/api";
import { destroySession } from "@/lib/auth";

export async function POST() {
  try {
    await destroySession();
    return jsonOk({ message: "Signed out" });
  } catch (error) {
    return jsonError(error);
  }
}
