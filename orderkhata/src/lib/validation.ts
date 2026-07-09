import { z } from "zod";

export const bdPhoneRegex = /^(\+?88)?01[3-9]\d{8}$/;

export function normalizeBdPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("880")) return `0${digits.slice(3)}`;
  if (digits.startsWith("88")) return `0${digits.slice(2)}`;
  if (digits.startsWith("01")) return digits;
  return digits;
}

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Invalid email address").max(120),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password is too long"),
  phone: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || bdPhoneRegex.test(normalizeBdPhone(v)), {
      message: "Invalid Bangladesh phone number",
    }),
  locale: z.enum(["bn", "en"]).default("bn"),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1, "Password is required"),
});

export const shopSetupSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(48)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase letters, numbers, and hyphens")
    .optional(),
  bkashNumber: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || bdPhoneRegex.test(normalizeBdPhone(v)), {
      message: "Invalid bKash number",
    }),
  nagadNumber: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || bdPhoneRegex.test(normalizeBdPhone(v)), {
      message: "Invalid Nagad number",
    }),
  defaultDeliveryCharge: z.coerce.number().int().min(0).max(100_000).default(0),
  publicFormEnabled: z.boolean().default(true),
});

export const shopUpdateSchema = shopSetupSchema.partial();

export const orderItemSchema = z.object({
  name: z.string().trim().min(1).max(120),
  quantity: z.coerce.number().int().min(1).max(9999),
  unitPrice: z.coerce.number().int().min(0).max(10_000_000).optional(),
});

export const orderCreateSchema = z
  .object({
    customerName: z.string().trim().min(2).max(80),
    customerPhone: z
      .string()
      .trim()
      .refine((v) => bdPhoneRegex.test(normalizeBdPhone(v)), {
        message: "Invalid Bangladesh phone number",
      }),
    customerAddress: z.string().trim().max(300).optional(),
    items: z.array(orderItemSchema).min(1, "At least one item is required").max(50),
    totalAmount: z.coerce.number().int().min(0).max(50_000_000).optional(),
    advancePaid: z.coerce.number().int().min(0).max(50_000_000).default(0),
    paymentMethod: z.enum(["BKASH", "NAGAD", "COD", "OTHER"]).default("COD"),
    notes: z.string().trim().max(500).optional(),
    courierName: z.string().trim().max(80).optional(),
    trackingNumber: z.string().trim().max(80).optional(),
  })
  .superRefine((data, ctx) => {
    const computedTotal = data.items.reduce(
      (sum, item) => sum + (item.unitPrice ?? 0) * item.quantity,
      0,
    );
    const total = data.totalAmount ?? computedTotal;
    if (total <= 0) {
      ctx.addIssue({
        code: "custom",
        message: "Total amount must be greater than zero",
        path: ["totalAmount"],
      });
    }
    if (data.advancePaid > total) {
      ctx.addIssue({
        code: "custom",
        message: "Advance cannot exceed total amount",
        path: ["advancePaid"],
      });
    }
  });

export const orderUpdateSchema = z
  .object({
    customerName: z.string().trim().min(2).max(80).optional(),
    customerPhone: z
      .string()
      .trim()
      .refine((v) => bdPhoneRegex.test(normalizeBdPhone(v)), {
        message: "Invalid Bangladesh phone number",
      })
      .optional(),
    customerAddress: z.string().trim().max(300).nullable().optional(),
    items: z.array(orderItemSchema).min(1).max(50).optional(),
    totalAmount: z.coerce.number().int().min(0).max(50_000_000).optional(),
    advancePaid: z.coerce.number().int().min(0).max(50_000_000).optional(),
    paymentMethod: z.enum(["BKASH", "NAGAD", "COD", "OTHER"]).optional(),
    status: z.enum(["NEW", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"]).optional(),
    notes: z.string().trim().max(500).nullable().optional(),
    courierName: z.string().trim().max(80).nullable().optional(),
    trackingNumber: z.string().trim().max(80).nullable().optional(),
    version: z.coerce.number().int().min(1),
  })
  .refine((data) => Object.keys(data).length > 1, {
    message: "At least one field must be updated besides version",
  });

export const orderQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(80).optional(),
  status: z.enum(["NEW", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED", "ALL"]).optional(),
  payment: z.enum(["UNPAID", "PARTIAL", "PAID", "DUE", "ALL"]).optional(),
  date: z.enum(["today", "week", "month", "all"]).default("all"),
});

export const publicOrderSchema = z
  .object({
    customerName: z.string().trim().min(2).max(80),
    customerPhone: z
      .string()
      .trim()
      .refine((v) => bdPhoneRegex.test(normalizeBdPhone(v)), {
        message: "Invalid Bangladesh phone number",
      }),
    customerAddress: z.string().trim().max(300).optional(),
    items: z.array(orderItemSchema).min(1, "At least one item is required").max(50),
    totalAmount: z.coerce.number().int().min(0).max(50_000_000).optional(),
    advancePaid: z.coerce.number().int().min(0).max(50_000_000).default(0),
    paymentMethod: z.enum(["BKASH", "NAGAD", "COD", "OTHER"]).default("COD"),
    notes: z.string().trim().max(500).optional(),
  })
  .superRefine((data, ctx) => {
    const computedTotal = data.items.reduce(
      (sum, item) => sum + (item.unitPrice ?? 0) * item.quantity,
      0,
    );
    const total = data.totalAmount ?? computedTotal;
    if (total <= 0) {
      ctx.addIssue({
        code: "custom",
        message: "Total amount must be greater than zero",
        path: ["totalAmount"],
      });
    }
    if (data.advancePaid > total) {
      ctx.addIssue({
        code: "custom",
        message: "Advance cannot exceed total amount",
        path: ["advancePaid"],
      });
    }
  });

export function formatZodError(error: z.ZodError) {
  return error.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
  }));
}

import { AppError } from "@/lib/errors";

export function parseBody<T>(schema: z.ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new AppError("VALIDATION_ERROR", "Validation failed", 400, formatZodError(result.error));
  }
  return result.data;
}
