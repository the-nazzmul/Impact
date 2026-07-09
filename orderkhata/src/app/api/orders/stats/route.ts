import { jsonOk, jsonError } from "@/lib/api";
import { requireShop } from "@/lib/auth";
import { getDashboardStats } from "@/lib/order-service";

export async function GET() {
  try {
    const { shop } = await requireShop();
    const stats = await getDashboardStats(shop.id);
    return jsonOk({ stats });
  } catch (error) {
    return jsonError(error);
  }
}
