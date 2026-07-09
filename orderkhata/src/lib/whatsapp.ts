import { amountDue } from "@/lib/orders";
import type { OrderItem } from "@/lib/orders";

type TemplateParams = {
  shopName: string;
  customerName: string;
  items: OrderItem[];
  totalAmount: number;
  advancePaid: number;
  bkashNumber?: string | null;
  nagadNumber?: string | null;
  trackingNumber?: string | null;
  courierName?: string | null;
};

function formatBdt(amount: number) {
  return `৳${amount.toLocaleString("en-BD")}`;
}

function itemsText(items: OrderItem[]) {
  return items.map((i) => `${i.name} × ${i.quantity}`).join(", ");
}

export function orderConfirmMessage(p: TemplateParams, locale: "bn" | "en") {
  const due = amountDue(p.totalAmount, p.advancePaid);
  if (locale === "bn") {
    return `হাই ${p.customerName}!
আপনার অর্ডার নিশ্চিত হয়েছে ✅

আইটেম: ${itemsText(p.items)}
মোট: ${formatBdt(p.totalAmount)}
এডভান্স: ${formatBdt(p.advancePaid)}
বাকি: ${formatBdt(due)}

ধন্যবাদ!
${p.shopName}`;
  }
  return `Hi ${p.customerName}!
Your order is confirmed ✅

Items: ${itemsText(p.items)}
Total: ${formatBdt(p.totalAmount)}
Advance: ${formatBdt(p.advancePaid)}
Due: ${formatBdt(due)}

Thank you!
${p.shopName}`;
}

export function paymentReminderMessage(p: TemplateParams, locale: "bn" | "en") {
  const due = amountDue(p.totalAmount, p.advancePaid);
  const paymentLines =
    locale === "bn"
      ? [
          p.bkashNumber ? `bKash: ${p.bkashNumber} (Personal)` : null,
          p.nagadNumber ? `Nagad: ${p.nagadNumber} (Personal)` : null,
        ]
          .filter(Boolean)
          .join("\n")
      : [
          p.bkashNumber ? `bKash: ${p.bkashNumber} (Personal)` : null,
          p.nagadNumber ? `Nagad: ${p.nagadNumber} (Personal)` : null,
        ]
          .filter(Boolean)
          .join("\n");

  if (locale === "bn") {
    return `হাই ${p.customerName}!
আপনার অর্ডারের বাকি পেমেন্ট: ${formatBdt(due)}

${paymentLines || "পেমেন্ট মেথড জানতে আমাদের মেসেজ করুন।"}
পেমেন্ট করে ট্রানজেকশন ID পাঠান।

ধন্যবাদ 🙏
${p.shopName}`;
  }
  return `Hi ${p.customerName}!
Remaining payment for your order: ${formatBdt(due)}

${paymentLines || "Message us for payment details."}
Please send the transaction ID after payment.

Thank you 🙏
${p.shopName}`;
}

export function shippingUpdateMessage(p: TemplateParams, locale: "bn" | "en") {
  if (locale === "bn") {
    return `হাই ${p.customerName}!
আপনার পার্সেল পাঠানো হয়েছে 🚚

${p.courierName ? `কুরিয়ার: ${p.courierName}` : ""}
${p.trackingNumber ? `ট্র্যাকিং: ${p.trackingNumber}` : ""}

${p.shopName}`;
  }
  return `Hi ${p.customerName}!
Your parcel has been shipped 🚚

${p.courierName ? `Courier: ${p.courierName}` : ""}
${p.trackingNumber ? `Tracking: ${p.trackingNumber}` : ""}

${p.shopName}`;
}

export function whatsappUrl(phone: string, message: string) {
  const normalized = phone.replace(/\D/g, "");
  const intl = normalized.startsWith("880") ? normalized : `88${normalized.startsWith("0") ? normalized.slice(1) : normalized}`;
  return `https://wa.me/${intl}?text=${encodeURIComponent(message)}`;
}
