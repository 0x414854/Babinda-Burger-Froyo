import { z } from "zod";
import type { MenuProduct } from "@/data/menu";

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "preparing",
  "ready",
  "completed",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_META: Record<
  OrderStatus,
  { label: string; description: string; tone: string }
> = {
  pending: {
    label: "Awaiting confirmation",
    description: "We have your order. The kitchen will confirm it shortly.",
    tone: "amber",
  },
  confirmed: {
    label: "Confirmed",
    description: "The kitchen has confirmed your order and pickup time.",
    tone: "green",
  },
  preparing: {
    label: "On the grill",
    description: "Your food is being cooked fresh right now.",
    tone: "orange",
  },
  ready: {
    label: "Ready for pickup",
    description: "Your order is bagged and waiting at the counter.",
    tone: "green",
  },
  completed: {
    label: "Completed",
    description: "Thanks for supporting a local business. See you next time.",
    tone: "neutral",
  },
  cancelled: {
    label: "Cancelled",
    description: "This order was cancelled. Call us if you have any questions.",
    tone: "red",
  },
};

export type ResolvedOption = {
  optionId: string;
  name: string;
  priceCents: number;
};

export type ResolvedSelectionGroup = {
  groupId: string;
  groupName: string;
  options: ResolvedOption[];
};

export type OrderLine = {
  productId: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
  selections: ResolvedSelectionGroup[];
  note?: string;
};

export type Order = {
  id: string;
  reference: string;
  createdAt: string;
  updatedAt: string;
  status: OrderStatus;
  customer: {
    name: string;
    phone: string;
    email: string;
    notes?: string;
  };
  pickup: {
    date: string;
    time: string;
    iso: string;
    label: string;
  };
  items: OrderLine[];
  subtotalCents: number;
  totalCents: number;
  currency: "AUD";
  orderType: "PICKUP";
  statusHistory: Array<{ status: OrderStatus; at: string }>;
};

export type CartSelection = { groupId: string; optionIds: string[] };

export type CartLineInput = {
  productId: string;
  quantity: number;
  selections: CartSelection[];
  note?: string;
};

export const cartLineSchema = z.object({
  productId: z.string().min(1).max(80),
  quantity: z.number().int().min(1).max(20),
  selections: z
    .array(
      z.object({
        groupId: z.string().min(1).max(80),
        optionIds: z.array(z.string().min(1).max(80)).max(20),
      }),
    )
    .max(12)
    .default([]),
  note: z.string().trim().max(180).optional(),
});

const phoneRegex = /^(\+?61|0)[2-478]\d{8}$/;

export const createOrderSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(2, "Please enter your name.").max(80),
    phone: z
      .string()
      .trim()
      .min(8, "Please enter a contact number.")
      .max(20)
      .transform((value) => value.replace(/[^\d+]/g, ""))
      .refine((value) => phoneRegex.test(value), {
        message: "Enter a valid Australian mobile or landline number.",
      }),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .min(5, "Please enter your email address.")
      .max(160)
      .refine((value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value), {
        message: "Enter a valid email address.",
      }),
    notes: z.string().trim().max(500).optional(),
  }),
  pickupDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  pickupTime: z.string().regex(/^\d{2}:\d{2}$/),
  items: z.array(cartLineSchema).min(1, "Your cart is empty.").max(40),
  expectedSubtotalCents: z.number().int().nonnegative().optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export class OrderValidationError extends Error {
  issues: string[];

  constructor(message: string, issues: string[] = []) {
    super(message);
    this.name = "OrderValidationError";
    this.issues = issues;
  }
}

export class MenuChangedError extends Error {}

/**
 * Rebuilds every line from the canonical menu. Prices, option names and
 * availability are never read from the client.
 */
export function priceOrder(items: CartLineInput[], products: ReadonlyMap<string, MenuProduct>): {
  lines: OrderLine[];
  subtotalCents: number;
} {
  if (!items.length) {
    throw new OrderValidationError("Your cart is empty.");
  }

  const lines = items.map((line) => {
    const product = products.get(line.productId);
    if (!product?.orderable) {
      throw new MenuChangedError(
        product
          ? `${product.name} is no longer available for online pickup. Please update your bag.`
          : "An item in your bag is no longer on the menu. Please update your bag.",
      );
    }

    const selections = resolveSelections(product, line.selections, line.quantity);
    const optionsCents = selections.reduce(
      (sum, group) =>
        sum + group.options.reduce((groupSum, option) => groupSum + option.priceCents, 0),
      0,
    );
    const unitPriceCents = product.priceCents + optionsCents;
    const lineTotalCents = unitPriceCents * line.quantity;

    return {
      productId: product.id,
      name: product.name,
      quantity: line.quantity,
      unitPriceCents,
      lineTotalCents,
      selections,
      ...(line.note ? { note: line.note } : {}),
    } satisfies OrderLine;
  });

  const subtotalCents = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);

  return { lines, subtotalCents };
}

function resolveSelections(
  product: MenuProduct,
  selections: CartSelection[],
  quantity: number,
): ResolvedSelectionGroup[] {
  const groups = product.optionGroups ?? [];
  const seen = new Set<string>();
  const resolved: ResolvedSelectionGroup[] = [];

  for (const selection of selections) {
    if (seen.has(selection.groupId)) {
      throw new OrderValidationError("Please refresh your cart and try again.");
    }
    seen.add(selection.groupId);

    const group = groups.find((candidate) => candidate.id === selection.groupId);
    if (!group) {
      throw new OrderValidationError(
        `One of the options for ${product.name} is no longer available.`,
      );
    }

    const optionIds = [...new Set(selection.optionIds)];
    if (group.type === "single" && optionIds.length > 1) {
      throw new OrderValidationError(`Choose only one option for ${group.name}.`);
    }
    if (optionIds.length > (group.maxSelections ?? group.options.length)) {
      throw new OrderValidationError(`Too many options selected for ${group.name}.`);
    }

    const options = optionIds.map((optionId) => {
      const option = group.options.find((candidate) => candidate.id === optionId);
      if (!option) {
        throw new OrderValidationError(
          `One of the options for ${product.name} is no longer available.`,
        );
      }
      return {
        optionId: option.id,
        name: option.name,
        priceCents: option.priceCents,
      };
    });

    if (options.length) {
      resolved.push({ groupId: group.id, groupName: group.name, options });
    }
  }

  for (const group of groups) {
    if (!group.required) continue;
    const match = resolved.find((selection) => selection.groupId === group.id);
    if (!match || match.options.length !== 1) {
      throw new OrderValidationError(
        `Please choose an option for ${group.name} (${quantity} × ${product.name}).`,
      );
    }
  }

  return resolved;
}

export function makeOrderReference(now = new Date()) {
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Australia/Brisbane",
    year: "2-digit",
    month: "2-digit",
    day: "2-digit",
  })
    .format(now)
    .replaceAll("-", "");
  const random = Math.random().toString(36).toUpperCase().slice(2, 6).padEnd(4, "X");
  return `${date}-${random}`;
}

export function formatPickupDate(date: string) {
  const parsed = new Date(`${date}T12:00:00+10:00`);
  return new Intl.DateTimeFormat("en-AU", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "Australia/Brisbane",
  }).format(parsed);
}

export function formatPickupTime(time: string) {
  const [hourString, minute] = time.split(":");
  const hour = Number(hourString);
  const suffix = hour >= 12 ? "pm" : "am";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}${minute === "00" ? "" : `:${minute}`}${suffix}`;
}

export function formatPickupLabel(date: string, time: string) {
  return `${formatPickupDate(date)}, ${formatPickupTime(time)}`;
}
