/**
 * Verified business information.
 *
 * Sources checked 6 December 2026:
 * - Babinda Visitor Information Centre — address, phone, email and tagline.
 * - Babinda Burgers & Froyo Facebook page — "proudly locally owned", rotating
 *   froyo flavours and current specials.
 * - Google reviews — current rating snapshot supplied for the site: 4.8 from
 *   113 reviews.
 * - Public menu imagery — current menu items, descriptions and prices.
 *
 * Any value that could not be independently checked is marked as a placeholder
 * in the relevant data file and in README.md.
 */

export const BUSINESS = {
  name: "Babinda Burgers & Froyo",
  legalName: "Babinda Burgers & Froyo",
  shortName: "Babinda",
  tagline: "Best in the Tropics",
  description:
    "Fresh smash burgers, crispy chips and creamy frozen yoghurt, made with tropical North Queensland flavour on Munro Street, Babinda.",
  address: {
    street: "103 Munro Street",
    locality: "Babinda",
    region: "QLD",
    postcode: "4861",
    country: "Australia",
    countryCode: "AU",
    display: "103 Munro Street, Babinda QLD 4861",
  },
  phone: {
    display: "+61 461 384 589",
    local: "0461 384 589",
    href: "tel:+61461384589",
  },
  email: "babindaburgers@gmail.com",
  coordinates: {
    latitude: -17.344136,
    longitude: 145.92122,
  },
  maps: {
    directions:
      "https://www.google.com/maps/dir/?api=1&destination=Babinda+Burgers+%26+Froyo%2C+103+Munro+St%2C+Babinda+QLD+4861",
    listing:
      "https://www.google.com/maps/search/?api=1&query=Babinda+Burgers+%26+Froyo%2C+103+Munro+St%2C+Babinda+QLD+4861",
    embed:
      "https://www.google.com/maps?q=Babinda%20Burgers%20%26%20Froyo%2C%20103%20Munro%20St%2C%20Babinda%20QLD%204861&output=embed",
  },
  socials: {
    facebook:
      "https://www.facebook.com/people/Babinda-Burgers-Froyo/61587406746001/",
    instagram: "https://www.instagram.com/babindaburgersandfroyo/",
  },
  hours: [
    { day: "Monday", short: "Mon", open: "10:00", close: "20:00" },
    { day: "Tuesday", short: "Tue", open: "10:00", close: "20:00" },
    { day: "Wednesday", short: "Wed", open: "10:00", close: "20:00" },
    { day: "Thursday", short: "Thu", open: "10:00", close: "20:00" },
    { day: "Friday", short: "Fri", open: "10:00", close: "20:00" },
    { day: "Saturday", short: "Sat", open: "10:00", close: "20:00" },
    { day: "Sunday", short: "Sun", open: "10:00", close: "20:00" },
  ],
  rating: {
    value: 4.8,
    count: 113,
    source: "Google reviews",
    snapshot: "December 2026",
  },
  ordering: {
    timeZone: "Australia/Brisbane",
    // Orders stop 30 minutes before the kitchen closes.
    lastOrderBeforeCloseMinutes: 30,
    // Give the kitchen at least 25 minutes from order submission.
    minimumLeadMinutes: 25,
    pickupIntervalMinutes: 15,
    // How many days ahead customers can schedule a pickup.
    bookingDays: 2,
    feesCents: 0,
    currency: "AUD",
    orderType: "PICKUP",
  },
  offers: {
    localsDiscount:
      "15% off the menu for locals with ID (froyo excluded), as advertised in store.",
    publicHolidaySurcharge: "A 15% surcharge applies on public holidays.",
  },
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
} as const;

export type BusinessDay = (typeof BUSINESS.hours)[number];
export type BusinessHour = {
  day: string;
  short: string;
  open: string;
  close: string;
};

export function isBusinessOpenNow(date = new Date()) {
  const weekday = new Intl.DateTimeFormat("en-AU", {
    timeZone: BUSINESS.ordering.timeZone,
    weekday: "long",
  }).format(date);
  const hours = BUSINESS.hours.find((day) => day.day === weekday);
  if (!hours) return false;

  const minutes = getBusinessMinutes(date);
  const [openHour, openMinute] = hours.open.split(":").map(Number);
  const [closeHour, closeMinute] = hours.close.split(":").map(Number);
  const opensAt = openHour * 60 + openMinute;
  const closesAt = closeHour * 60 + closeMinute;

  return closesAt > opensAt
    ? minutes >= opensAt && minutes < closesAt
    : minutes >= opensAt || minutes < closesAt;
}

export function getBusinessMinutes(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-AU", {
    timeZone: BUSINESS.ordering.timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 0);
  const minute = Number(
    parts.find((part) => part.type === "minute")?.value ?? 0,
  );
  return hour * 60 + minute;
}

export function formatOpeningHours(open: string, close: string) {
  const format = (time: string) => {
    const [hourString, minute] = time.split(":");
    const hour = Number(hourString);
    const suffix = hour >= 12 ? "pm" : "am";
    const displayHour = hour % 12 === 0 ? 12 : hour % 12;
    return `${displayHour}${minute === "00" ? "" : `:${minute}`}${suffix}`;
  };
  return `${format(open)}–${format(close)}`;
}

export const STORE_CREDIT =
  "Menu and venue photography includes supplied restaurant imagery and licensed stock photography. See README for credits.";
