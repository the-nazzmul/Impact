import { jsonOk, jsonError } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return jsonOk({ user: null });
    }
    return jsonOk({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        locale: user.locale,
        phone: user.phone,
        hasShop: Boolean(user.shop),
        shop: user.shop
          ? {
              id: user.shop.id,
              name: user.shop.name,
              slug: user.shop.slug,
              plan: user.shop.plan,
              bkashNumber: user.shop.bkashNumber,
              nagadNumber: user.shop.nagadNumber,
              defaultDeliveryCharge: user.shop.defaultDeliveryCharge,
              publicFormEnabled: user.shop.publicFormEnabled,
            }
          : null,
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}
