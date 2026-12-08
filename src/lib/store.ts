import { promises as fs } from "node:fs";
import path from "node:path";
import type { Order, OrderStatus } from "@/lib/order";
import { ORDER_DATA_DIR } from "@/lib/order-data-directory";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

const ORDERS_FILE = path.join(ORDER_DATA_DIR, "orders.json");

let writeQueue: Promise<unknown> = Promise.resolve();

async function readLocalOrders(): Promise<Order[]> {
  try {
    const raw = await fs.readFile(ORDERS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error("Invalid local order store.");
    return parsed as Order[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

async function writeLocalOrders(orders: Order[]) {
  await fs.mkdir(ORDER_DATA_DIR, { recursive: true });
  const temp = `${ORDERS_FILE}.tmp`;
  await fs.writeFile(temp, JSON.stringify(orders, null, 2), "utf8");
  await fs.rename(temp, ORDERS_FILE);
}

function enqueue<T>(operation: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(operation, operation);
  writeQueue = next.catch(() => undefined);
  return next;
}

type Row = {
  id: string;
  reference: string;
  created_at: string;
  updated_at: string;
  status: OrderStatus;
  customer: Order["customer"];
  pickup: Order["pickup"];
  items: Order["items"];
  subtotal_cents: number;
  total_cents: number;
  currency: "AUD";
  order_type: "PICKUP";
  status_history: Order["statusHistory"];
};

type ReportOrder = Pick<Order, "status" | "createdAt" | "updatedAt" | "items" | "totalCents">;

function rowToOrder(row: Row): Order {
  return {
    id: row.id,
    reference: row.reference,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    status: row.status,
    customer: row.customer,
    pickup: row.pickup,
    items: row.items,
    subtotalCents: row.subtotal_cents,
    totalCents: row.total_cents,
    currency: row.currency,
    orderType: row.order_type,
    statusHistory: row.status_history ?? [],
  };
}

export async function createOrder(order: Order): Promise<Order> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    if (!supabase) throw new Error("Supabase is not configured.");
    const { error } = await supabase.from("orders").insert({
      id: order.id,
      reference: order.reference,
      created_at: order.createdAt,
      updated_at: order.updatedAt,
      status: order.status,
      customer: order.customer,
      pickup: order.pickup,
      items: order.items,
      subtotal_cents: order.subtotalCents,
      total_cents: order.totalCents,
      currency: order.currency,
      order_type: order.orderType,
      status_history: order.statusHistory,
    });
    if (error) throw new Error(`Could not save order: ${error.message}`);
    return order;
  }

  return enqueue(async () => {
    const orders = await readLocalOrders();
    orders.unshift(order);
    await writeLocalOrders(orders);
    return order;
  });
}

export async function getOrder(id: string): Promise<Order | null> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(`Could not load order: ${error.message}`);
    return data ? rowToOrder(data as Row) : null;
  }

  const orders = await readLocalOrders();
  return orders.find((order) => order.id === id) ?? null;
}

export async function listOrders(status?: OrderStatus): Promise<Order[]> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    if (!supabase) return [];
    let query = supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(300);
    if (status) query = query.eq("status", status);
    const { data, error } = await query;
    if (error) throw new Error(`Could not list orders: ${error.message}`);
    return (data as Row[]).map(rowToOrder);
  }

  const orders = await readLocalOrders();
  return status ? orders.filter((order) => order.status === status) : orders;
}

export async function countPendingOrders(): Promise<number> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { count, error } = await supabase.from("orders")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending");
    if (error) throw new Error(`Could not count pending orders: ${error.message}`);
    return count ?? 0;
  }

  const orders = await readLocalOrders();
  return orders.filter((order) => order.status === "pending").length;
}

export async function listOrdersForReport(start: string, end: string): Promise<ReportOrder[]> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const orders: ReportOrder[] = [];
    const pageSize = 500;
    let lastId: string | undefined;
    for (;;) {
      let query = supabase.from("orders")
        .select("id, status, created_at, updated_at, items, total_cents")
        .or(`and(created_at.gte.${start},created_at.lt.${end}),and(status.eq.completed,updated_at.gte.${start},updated_at.lt.${end})`)
        .order("id")
        .limit(pageSize);
      if (lastId) query = query.gt("id", lastId);
      const { data, error } = await query;
      if (error) throw new Error(`Could not load the order report: ${error.message}`);
      orders.push(...data.map((row) => ({
        status: row.status,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        items: row.items,
        totalCents: row.total_cents,
      })));
      if (data.length < pageSize) return orders;
      lastId = data[data.length - 1].id;
    }
  }

  const orders = await readLocalOrders();
  const from = Date.parse(start);
  const until = Date.parse(end);
  const isInRange = (iso: string) => {
    const timestamp = Date.parse(iso);
    return timestamp >= from && timestamp < until;
  };
  return orders.filter((order) =>
    isInRange(order.createdAt) || (order.status === "completed" && isInRange(order.updatedAt)),
  );
}

export async function updateOrderStatus(
  existing: Order,
  status: OrderStatus,
): Promise<Order | null> {
  const now = new Date().toISOString();
  const statusHistory = [...existing.statusHistory, { status, at: now }];

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("orders")
      .update({ status, updated_at: now, status_history: statusHistory })
      .eq("id", existing.id)
      .eq("updated_at", existing.updatedAt)
      .eq("status", existing.status)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(`Could not update order: ${error.message}`);
    return data ? rowToOrder(data as Row) : null;
  }

  return enqueue(async () => {
    const orders = await readLocalOrders();
    const index = orders.findIndex((order) =>
      order.id === existing.id &&
      order.updatedAt === existing.updatedAt &&
      order.status === existing.status,
    );
    if (index === -1) return null;
    const updated: Order = {
      ...orders[index],
      status,
      updatedAt: now,
      statusHistory,
    };
    orders[index] = updated;
    await writeLocalOrders(orders);
    return updated;
  });
}

export async function getOrderStats() {
  const orders = await listOrders();
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Australia/Brisbane",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const today = date.format(new Date());
  const active = orders.filter((order) =>
    ["pending", "confirmed", "preparing", "ready"].includes(order.status),
  );
  return {
    total: orders.length,
    pending: orders.filter((order) => order.status === "pending").length,
    active: active.length,
    todayOrderValueCents: orders
      .filter((order) => order.status !== "cancelled" && date.format(new Date(order.createdAt)) === today)
      .reduce((sum, order) => sum + order.totalCents, 0),
  };
}
