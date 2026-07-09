import { prisma } from "@/lib/prisma";
import { requireShop } from "@/lib/auth";
import { parseOrderItems } from "@/lib/orders";

export async function GET() {
  try {
    const { shop } = await requireShop();
    const orders = await prisma.order.findMany({
      where: { shopId: shop.id, deletedAt: null },
      orderBy: { createdAt: "desc" },
    });

    const header = [
      "id",
      "createdAt",
      "customerName",
      "customerPhone",
      "customerAddress",
      "items",
      "totalAmount",
      "advancePaid",
      "dueAmount",
      "paymentMethod",
      "paymentStatus",
      "status",
      "courierName",
      "trackingNumber",
      "notes",
    ];

    const rows = orders.map((o) => {
      const items = parseOrderItems(o.items)
        .map((i) => `${i.name} x${i.quantity}`)
        .join("; ");
      const due = Math.max(0, o.totalAmount - o.advancePaid);
      return [
        o.id,
        o.createdAt.toISOString(),
        o.customerName,
        o.customerPhone,
        o.customerAddress ?? "",
        items,
        o.totalAmount,
        o.advancePaid,
        due,
        o.paymentMethod,
        o.paymentStatus,
        o.status,
        o.courierName ?? "",
        o.trackingNumber ?? "",
        (o.notes ?? "").replace(/\n/g, " "),
      ];
    });

    const csv = [header, ...rows]
      .map((row) =>
        row
          .map((cell) => {
            const str = String(cell);
            if (str.includes(",") || str.includes('"') || str.includes("\n")) {
              return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
          })
          .join(","),
      )
      .join("\n");

    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="orderkhata-${shop.slug}-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  } catch (error) {
    const { jsonError } = await import("@/lib/api");
    return jsonError(error);
  }
}
