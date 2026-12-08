import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { AutoRefresh } from "@/components/admin/auto-refresh";
import { ProductRadar } from "@/components/admin/product-radar";
import { TimeSeriesChart } from "@/components/admin/time-series-chart";
import { ChevronLeft, ChevronRight } from "@/components/icons";
import { isAdminAuthenticated } from "@/lib/auth";
import { getSalesReport } from "@/lib/sales-report";
import { REPORT_PERIODS } from "@/lib/report-period";
import { formatAUD, formatAUDShort } from "@/lib/money";
import { addDays, getBusinessDate } from "@/lib/pickup";

export const metadata: Metadata = { title: "Sales stats" };

const formatCount = new Intl.NumberFormat("en-AU").format;
const firstDate = "0001-01-01";

export default async function AdminStatsPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string | string[]; period?: string | string[] }>;
}) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");

  const today = getBusinessDate();
  const query = await searchParams;
  const selected = z.iso.date().safeParse(query.date);
  const date = selected.success && selected.data >= firstDate && selected.data <= today ? selected.data : today;
  const period = z.enum(REPORT_PERIODS).safeParse(query.period).data ?? "day";
  const report = await getSalesReport(date, period);
  const currentPeriod = report.start <= today && today < report.end;
  const reportLink = (value: string, anchor: string) => ({ pathname: "/admin/stats", query: { period: value, date: anchor } });
  const metrics = [
    { label: "Orders received", value: formatCount(report.received), detail: `${formatCount(report.cancelled)} later cancelled`, tone: "bg-mango" },
    { label: "Pickups completed", value: formatCount(report.completed), detail: "Marked completed in this period", tone: "bg-lime" },
    { label: "Items collected", value: formatCount(report.collectedItems), detail: "Units from completed pickups", tone: "bg-paper" },
    { label: "Estimated sales", value: formatAUD(report.revenueCents), detail: "Recorded total of completed pickups", tone: "bg-leaf text-paper" },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-flame">Kitchen admin</p>
          <h1 className="display-lg mt-2">Sales stats.</h1>
          <p className="mt-2 text-sm text-muted">{report.label} · Brisbane time</p>
        </div>
        {period === "day" && currentPeriod ? <AutoRefresh /> : null}
      </div>

      <div className="mt-5 space-y-4 rounded-2xl border border-line bg-paper p-4">
        <nav aria-label="Report period" className="flex flex-wrap gap-2">
          {REPORT_PERIODS.map((value) => (
            <Link
              key={value}
              href={reportLink(value, date)}
              prefetch={false}
              aria-current={period === value ? "page" : undefined}
              className={`rounded-full border px-3.5 py-2 text-xs font-extrabold uppercase tracking-wide ${
                period === value ? "border-ink bg-ink text-paper" : "border-line hover:border-ink"
              }`}
            >
              {value}
            </Link>
          ))}
        </nav>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <form action="/admin/stats" className="flex flex-wrap items-end gap-3">
            <input type="hidden" name="period" value={period} />
            <div>
              <label htmlFor="stats-date" className="label">{period === "day" ? "Report date" : `Date within ${period}`}</label>
              <input key={date} id="stats-date" type="date" name="date" defaultValue={date} min={firstDate} max={today} required className="field !py-2" />
            </div>
            <button type="submit" className="btn btn-primary !px-4 !py-2.5">Show {period}</button>
          </form>
          <div className="flex flex-wrap items-center gap-2">
            {report.start > firstDate ? (
              <Link href={reportLink(period, addDays(report.start, -1))} prefetch={false} className="btn btn-outline !gap-1 !px-3 !py-2">
                <ChevronLeft className="size-4" /> Previous {period}
              </Link>
            ) : null}
            {!currentPeriod ? (
              <>
                <Link href={reportLink(period, today)} prefetch={false} className="btn btn-outline !px-3 !py-2">
                  Current {period}
                </Link>
                <Link href={reportLink(period, report.end)} prefetch={false} className="btn btn-outline !gap-1 !px-3 !py-2">
                  Next {period} <ChevronRight className="size-4" />
                </Link>
              </>
            ) : null}
          </div>
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {metrics.map((metric) => (
          <div key={metric.label} className={`min-w-0 rounded-2xl border border-ink/10 p-4 sm:p-5 ${metric.tone}`}>
            <dt className="text-[10px] font-extrabold uppercase tracking-wider">{metric.label}</dt>
            <dd className="mt-2 break-words font-display text-2xl font-extrabold leading-none tracking-tight tabular-nums md:text-3xl">{metric.value}</dd>
            <dd className="mt-2 text-xs leading-snug opacity-80">{metric.detail}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs leading-relaxed text-muted">
        Sales reflect order totals saved by the site. Counter discounts, surcharges
        and payment adjustments aren&apos;t recorded here.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <TimeSeriesChart
          title={`Orders received by ${report.unit}`}
          description="Includes orders that were later cancelled."
          data={report.buckets.map((bucket) => ({ label: bucket.shortLabel, value: bucket.received }))}
          formatValue={formatCount}
          tone="leaf"
        />
        <TimeSeriesChart
          title={`Estimated sales by ${report.unit}`}
          description="Order value based on when pickups were marked completed."
          data={report.buckets.map((bucket) => ({ label: bucket.shortLabel, value: bucket.revenueCents }))}
          formatValue={formatAUDShort}
          stepUnit={100}
          tone="flame"
        />
      </div>
      <details className="mt-3 rounded-xl border border-line bg-paper px-4 py-3">
        <summary className="cursor-pointer text-sm font-bold">Breakdown by {report.unit}</summary>
        <table className="mt-3 w-full table-fixed text-xs">
          <caption className="sr-only">Orders and estimated sales by {report.unit}</caption>
          <thead className="border-b border-line text-muted">
            <tr>
              <th scope="col" className="py-2 text-left capitalize">{report.unit}</th>
              <th scope="col" className="py-2 text-right">Received</th>
              <th scope="col" className="py-2 text-right">Completed</th>
              <th scope="col" className="py-2 text-right">Sales</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/70 tabular-nums">
            {report.buckets.map((bucket) => (
              <tr key={bucket.startsAt}>
                <th scope="row" className="py-2 pr-1 text-left font-semibold">{bucket.label}</th>
                <td className="py-2 text-right">{formatCount(bucket.received)}</td>
                <td className="py-2 text-right">{formatCount(bucket.completed)}</td>
                <td className="py-2 text-right">{formatAUD(bucket.revenueCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>

      <section className="mt-7 rounded-2xl border border-line bg-paper p-4 sm:p-6">
        <h2 className="font-display text-2xl font-extrabold tracking-tight">Products &amp; quantities</h2>
        <p className="mt-2 max-w-3xl text-xs leading-relaxed text-muted">
          Ordered counts exclude cancelled orders. Collected counts include any pickups
          completed in this period, even if they were ordered earlier.
        </p>
        {report.products.length === 0 ? (
          <p className="mt-5 rounded-xl bg-cream px-4 py-5 text-sm text-muted">No items ordered or collected in this period.</p>
        ) : (
          <div className="mt-4 grid items-start gap-4 md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-6">
            <ProductRadar products={report.products} />
            <table className="w-full table-fixed text-xs sm:text-sm">
              <caption className="sr-only">Units ordered and collected for each product</caption>
              <thead className="border-b border-line text-muted">
                <tr>
                  <th scope="col" className="w-1/2 py-2 text-left">Product</th>
                  <th scope="col" className="py-2 pl-1 text-right">Ordered</th>
                  <th scope="col" className="py-2 pl-1 text-right">Collected</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70">
                {report.products.map((product, index) => (
                  <tr key={product.id}>
                    <th scope="row" className="py-3 pr-2 text-left">
                      <span className="flex items-start gap-2">
                        <span className="min-w-5 shrink-0 rounded-full bg-cream px-1 py-0.5 text-center text-[10px] tabular-nums text-muted">
                          {index + 1}
                        </span>
                        <span className="min-w-0 break-words font-extrabold">{product.name}</span>
                      </span>
                    </th>
                    <td className="py-3 pl-1 text-right font-bold tabular-nums">{formatCount(product.ordered)}</td>
                    <td className="py-3 pl-1 text-right font-bold tabular-nums">{formatCount(product.collected)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
