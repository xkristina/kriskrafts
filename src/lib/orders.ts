import { z } from "zod";

/** Order rules shared by the pages and the API, so both always agree. */
export const orderStatuses = ["new", "confirmed", "ready", "completed", "cancelled"] as const;
export type OrderStatus = (typeof orderStatuses)[number];

/** Which statuses an order can move to next. Finished and cancelled orders are final. */
export const nextStatuses: Record<OrderStatus, OrderStatus[]> = {
  new: ["confirmed", "cancelled"],
  confirmed: ["ready", "cancelled"],
  ready: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

export const statusText: Record<OrderStatus, string> = {
  new: "We've got your request and will message you to confirm.",
  confirmed: "Confirmed. We're putting your order together.",
  ready: "Ready for pick up or delivery.",
  completed: "All done. Thank you for supporting handmade!",
  cancelled: "This order was cancelled.",
};

export const orderInput = z
  .object({
    customerName: z.string().trim().min(2, "Enter your name").max(80),
    contactMethod: z.enum(["instagram", "whatsapp", "email"]),
    contact: z.string().trim().min(3, "Enter how we can reach you").max(120),
    fulfilment: z.enum(["pickup", "delivery"]),
    note: z.string().trim().max(500).default(""),
    items: z
      .array(z.object({ sku: z.string().max(100), quantity: z.number().int().min(1).max(50) }))
      .min(1, "Pick at least one piece")
      .max(40)
      .refine((items) => new Set(items.map((i) => i.sku)).size === items.length, {
        message: "Each piece can only be listed once",
      }),
  })
  .superRefine((order, ctx) => {
    if (order.contactMethod === "email" && !z.string().email().safeParse(order.contact).success) {
      ctx.addIssue({ code: "custom", path: ["contact"], message: "Enter a valid email address" });
    }
    if (order.contactMethod === "whatsapp" && order.contact.replace(/\D/g, "").length < 7) {
      ctx.addIssue({ code: "custom", path: ["contact"], message: "Enter a valid phone number" });
    }
  });
export type OrderInput = z.input<typeof orderInput>;

export const staffOrderSources = ["instagram", "market"] as const;
export const stockReasons = ["made", "count", "damaged"] as const;
