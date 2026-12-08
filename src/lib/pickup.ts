import { BUSINESS, formatOpeningHours } from "@/data/business";

export type PickupSlot = { time: string; label: string };
export type PickupDay = { date: string; label: string; slots: PickupSlot[] };

const TIME_ZONE = BUSINESS.ordering.timeZone;
const INTERVAL = BUSINESS.ordering.pickupIntervalMinutes;
const LEAD = BUSINESS.ordering.minimumLeadMinutes;
const LAST_ORDER_BEFORE_CLOSE = BUSINESS.ordering.lastOrderBeforeCloseMinutes;
const BOOKING_DAYS = BUSINESS.ordering.bookingDays;

function zonedParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const lookup = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return {
    date: `${lookup.year}-${lookup.month}-${lookup.day}`,
    minutes: Number(lookup.hour) * 60 + Number(lookup.minute),
  };
}

export function getBusinessDate(date = new Date()) {
  return zonedParts(date).date;
}

export function addDays(dateString: string, days: number) {
  const date = new Date(`${dateString}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function formatDateLabel(dateString: string) {
  const date = new Date(`${dateString}T12:00:00+10:00`);
  const formatter = new Intl.DateTimeFormat("en-AU", {
    weekday: "long",
    day: "numeric",
    month: "short",
    timeZone: TIME_ZONE,
  });
  return formatter.format(date);
}

function timeLabel(minutes: number) {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const suffix = hour >= 12 ? "pm" : "am";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}${minute === 0 ? "" : `:${String(minute).padStart(2, "0")}`}${suffix}`;
}

function timeString(minutes: number) {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(
    minutes % 60,
  ).padStart(2, "0")}`;
}

/**
 * Builds pickup slots in the restaurant's timezone, not the server's.
 * The same function is used by the browser and the order API, so a submitted
 * slot is only accepted if the server can generate it independently.
 */
export function getPickupDays(now = new Date()): PickupDay[] {
  const today = zonedParts(now);
  const days: PickupDay[] = [];

  for (let offset = 0; offset < BOOKING_DAYS + 1; offset += 1) {
    const date = addDays(today.date, offset);
    const openMinutes = 8 * 60;
    const closeMinutes = 20 * 60;
    const lastSlot = closeMinutes - LAST_ORDER_BEFORE_CLOSE;

    let start = openMinutes;
    if (offset === 0) {
      const earliest = today.minutes + LEAD;
      // Round up to the next slot interval.
      start = Math.ceil(earliest / INTERVAL) * INTERVAL;
      start = Math.max(start, openMinutes);
    }

    const slots: PickupSlot[] = [];
    for (let minutes = start; minutes <= lastSlot; minutes += INTERVAL) {
      // Skip times that fall in the past on the current day.
      if (minutes < 0) continue;
      slots.push({ time: timeString(minutes), label: timeLabel(minutes) });
    }

    if (!slots.length && offset === 0) {
      // Today is fully booked out or closed — skip it, keep future days.
      continue;
    }

    days.push({
      date,
      label: offset === 0 ? `Today · ${formatDateLabel(date)}` : formatDateLabel(date),
      slots,
    });
  }

  return days;
}

export function isPickupSlotAvailable(
  date: string,
  time: string,
  now = new Date(),
): boolean {
  const days = getPickupDays(now);
  return days.some(
    (day) =>
      day.date === date && day.slots.some((slot) => slot.time === time),
  );
}

export function pickupIso(date: string, time: string) {
  // Queensland is UTC+10 all year (no daylight saving).
  return new Date(`${date}T${time}:00+10:00`).toISOString();
}

export function pickupLabel(date: string, time: string) {
  return `${formatDateLabel(date)}, ${timeLabel(
    Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5)),
  )}`;
}

export function pickupWindowLabel() {
  return formatOpeningHours("08:00", "20:00");
}
