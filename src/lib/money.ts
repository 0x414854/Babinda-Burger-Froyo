export function formatAUD(cents: number) {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
    minimumFractionDigits: 2,
  }).format(cents / 100);
}

export function formatAUDShort(cents: number) {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export function formatPhoneForDisplay(phone: string) {
  return phone.replace(/^\+61/, "0").replace(/\s+/g, " ").trim();
}

export function normalisePhone(phone: string) {
  return phone.replace(/[^\d+]/g, "");
}

export function isValidAustralianPhone(phone: string) {
  const normalised = normalisePhone(phone);
  return /^(\+?61|0)[2-478]\d{8}$/.test(normalised);
}
