import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatInTimeZone, fromZonedTime } from "date-fns-tz";

export const CLINIC_TIMEZONE = "Asia/Riyadh";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formats a UTC Date into Asia/Riyadh timezone string.
 */
export function formatRiyadhDateTime(date: Date | string, pattern = "yyyy-MM-dd HH:mm"): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return formatInTimeZone(d, CLINIC_TIMEZONE, pattern);
}

/**
 * Converts a local Asia/Riyadh date+time string (e.g. "2026-12-05", "10:00") to a UTC Date.
 */
export function riyadhToUtc(dateStr: string, timeStr: string): Date {
  return fromZonedTime(`${dateStr} ${timeStr}:00`, CLINIC_TIMEZONE);
}

/**
 * Generates a unique human-readable booking reference like SDC-482910.
 */
export function generateBookingRef(): string {
  const random = Math.floor(100000 + Math.random() * 900000);
  return `SDC-${random}`;
}

/**
 * Normalizes Saudi / international phone numbers for consistent lookup.
 */
export function normalizePhoneNumber(phone: string): string {
  const cleaned = phone.replace(/[\s\-()]/g, "");
  if (cleaned.startsWith("05") && cleaned.length === 10) {
    return `+966${cleaned.slice(1)}`;
  }
  if (cleaned.startsWith("5") && cleaned.length === 9) {
    return `+966${cleaned}`;
  }
  if (cleaned.startsWith("00")) {
    return `+${cleaned.slice(2)}`;
  }
  return cleaned;
}
