import { BUSINESS } from "@/data/business";
import { addDays, pickupIso } from "@/lib/pickup";

export const REPORT_PERIODS = ["day", "week", "month", "year"] as const;
export type ReportPeriod = (typeof REPORT_PERIODS)[number];

const timeZone = BUSINESS.ordering.timeZone;
const dayLabel = new Intl.DateTimeFormat("en-AU", { dateStyle: "full", timeZone });
const shortDayLabel = new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "short", year: "numeric", timeZone });
const monthLabel = new Intl.DateTimeFormat("en-AU", { month: "long", year: "numeric", timeZone });
const shortMonthLabel = new Intl.DateTimeFormat("en-AU", { month: "short", timeZone });
const weekdayLabel = new Intl.DateTimeFormat("en-AU", { weekday: "short", timeZone });

function addMonths(firstOfMonth: string, months: number) {
  const date = new Date(`${firstOfMonth}T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + months);
  return date.toISOString().slice(0, 10);
}

function noon(date: string) {
  return new Date(pickupIso(date, "12:00"));
}

export function getReportPeriod(date: string, period: ReportPeriod) {
  switch (period) {
    case "day":
      return {
        start: date,
        end: addDays(date, 1),
        label: dayLabel.format(noon(date)),
        unit: "hour",
        buckets: Array.from({ length: 24 }, (_, hour) => {
          const label = `${String(hour).padStart(2, "0")}:00`;
          return { label, shortLabel: label, startsAt: Date.parse(pickupIso(date, label)) };
        }),
      } as const;
    case "week": {
      const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
      const start = addDays(date, -((weekday + 6) % 7));
      return {
        start,
        end: addDays(start, 7),
        label: shortDayLabel.formatRange(noon(start), noon(addDays(start, 6))),
        unit: "day",
        buckets: Array.from({ length: 7 }, (_, day) => {
          const dayDate = addDays(start, day);
          return {
            label: shortDayLabel.format(noon(dayDate)),
            shortLabel: weekdayLabel.format(noon(dayDate)),
            startsAt: Date.parse(pickupIso(dayDate, "00:00")),
          };
        }),
      } as const;
    }
    case "month": {
      const start = `${date.slice(0, 7)}-01`;
      const end = addMonths(start, 1);
      const days = Number(addDays(end, -1).slice(-2));
      return {
        start,
        end,
        label: monthLabel.format(noon(start)),
        unit: "day",
        buckets: Array.from({ length: days }, (_, day) => {
          const dayDate = addDays(start, day);
          return {
            label: shortDayLabel.format(noon(dayDate)),
            shortLabel: String(day + 1),
            startsAt: Date.parse(pickupIso(dayDate, "00:00")),
          };
        }),
      } as const;
    }
    case "year": {
      const start = `${date.slice(0, 4)}-01-01`;
      return {
        start,
        end: addMonths(start, 12),
        label: date.slice(0, 4),
        unit: "month",
        buckets: Array.from({ length: 12 }, (_, month) => {
          const monthDate = addMonths(start, month);
          return {
            label: monthLabel.format(noon(monthDate)),
            shortLabel: shortMonthLabel.format(noon(monthDate)),
            startsAt: Date.parse(pickupIso(monthDate, "00:00")),
          };
        }),
      } as const;
    }
  }
}
