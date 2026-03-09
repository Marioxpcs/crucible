import { db } from "@/lib/db";

// ---------------------------------------------------------------------------
// Slug generation
// ---------------------------------------------------------------------------

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Generates a URL-safe slug from a business name, appending -1, -2, etc.
 * if the slug is already taken in the database.
 */
export async function generateSlug(businessName: string): Promise<string> {
  const base = slugify(businessName);

  const existing = await db.business.findUnique({ where: { slug: base } });
  if (!existing) return base;

  let counter = 1;
  while (true) {
    const candidate = `${base}-${counter}`;
    const taken = await db.business.findUnique({ where: { slug: candidate } });
    if (!taken) return candidate;
    counter++;
  }
}

// ---------------------------------------------------------------------------
// Phone number formatting
// ---------------------------------------------------------------------------

/**
 * Formats a 10-digit US phone number string to (XXX) XXX-XXXX.
 * Returns the original string if it can't be parsed.
 */
export function formatPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  if (digits.length === 11 && digits[0] === "1") {
    return `(${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
  }
  return phone;
}

// ---------------------------------------------------------------------------
// Business hours formatting
// ---------------------------------------------------------------------------

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

interface HourEntry {
  dayOfWeek: number;
  openTime?: string | null;
  closeTime?: string | null;
  isClosed: boolean;
}

function formatTime(time: string): string {
  const [hourStr, minuteStr] = time.split(":");
  const hour = parseInt(hourStr, 10);
  const minute = minuteStr ?? "00";
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${minute} ${period}`;
}

/**
 * Converts an array of BusinessHour rows to human-readable strings per day.
 * Example output: { Monday: "11:00 AM – 9:00 PM", Sunday: "Closed" }
 */
export function formatBusinessHours(hours: HourEntry[]): Record<string, string> {
  const sorted = [...hours].sort((a, b) => a.dayOfWeek - b.dayOfWeek);
  const result: Record<string, string> = {};

  for (const h of sorted) {
    const dayName = DAY_NAMES[h.dayOfWeek] ?? `Day ${h.dayOfWeek}`;
    if (h.isClosed || !h.openTime || !h.closeTime) {
      result[dayName] = "Closed";
    } else {
      result[dayName] = `${formatTime(h.openTime)} – ${formatTime(h.closeTime)}`;
    }
  }

  return result;
}

// ---------------------------------------------------------------------------
// Misc helpers
// ---------------------------------------------------------------------------

export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 1) + "…";
}

export function absoluteUrl(path: string): string {
  const base = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  return `${base}${path}`;
}
