import { pickupIso } from "@/lib/pickup";
import { getReportPeriod, type ReportPeriod } from "@/lib/report-period";
import { listOrdersForReport } from "@/lib/store";

export async function getSalesReport(date: string, period: ReportPeriod) {
  const range = getReportPeriod(date, period);
  const start = pickupIso(range.start, "00:00");
  const end = pickupIso(range.end, "00:00");
  const endMs = Date.parse(end);
  const orders = await listOrdersForReport(start, end);
  const buckets = range.buckets.map((bucket) => ({ ...bucket, received: 0, completed: 0, revenueCents: 0 }));

  function bucketFor(timestamp: number) {
    if (timestamp >= endMs) return;
    return buckets.findLast((bucket) => timestamp >= bucket.startsAt);
  }

  const products = new Map<string, { id: string; name: string; ordered: number; collected: number; latestOrder: number }>();
  let received = 0;
  let cancelled = 0;
  let completed = 0;
  let collectedItems = 0;
  let revenueCents = 0;

  for (const order of orders) {
    const createdAt = Date.parse(order.createdAt);
    const receivedBucket = bucketFor(createdAt);
    // Status changes are the only writes to updatedAt. A currently completed
    // order contributes once, at its most recent completion.
    const completedBucket = order.status === "completed" ? bucketFor(Date.parse(order.updatedAt)) : undefined;

    if (receivedBucket) {
      receivedBucket.received++;
      received++;
      if (order.status === "cancelled") cancelled++;
    }
    if (completedBucket) {
      completedBucket.completed++;
      completedBucket.revenueCents += order.totalCents;
      completed++;
      revenueCents += order.totalCents;
    }

    const countedAsOrdered = Boolean(receivedBucket) && order.status !== "cancelled";
    if (!countedAsOrdered && !completedBucket) continue;

    for (const item of order.items) {
      const product = products.get(item.productId) ?? {
        id: item.productId, name: item.name, ordered: 0, collected: 0, latestOrder: createdAt,
      };
      if (createdAt >= product.latestOrder) {
        product.name = item.name;
        product.latestOrder = createdAt;
      }
      if (countedAsOrdered) product.ordered += item.quantity;
      if (completedBucket) {
        product.collected += item.quantity;
        collectedItems += item.quantity;
      }
      products.set(product.id, product);
    }
  }

  return {
    received,
    cancelled,
    completed,
    collectedItems,
    revenueCents,
    label: range.label,
    unit: range.unit,
    start: range.start,
    end: range.end,
    buckets,
    products: [...products.values()].sort((a, b) =>
      b.ordered - a.ordered || b.collected - a.collected || a.name.localeCompare(b.name),
    ),
  };
}
