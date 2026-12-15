import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return "—";
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Returns today's date string (YYYY-MM-DD) in Asia/Kolkata (IST).
 */
export function getTodayIST(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/**
 * Formats an ISO timestamp into readable IST date/time.
 */
export function formatTimeIST(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    day: "numeric",
    month: "short",
  }).format(date);
}

/**
 * Checks if driver availability timestamp is older than thresholdHours (default 12h).
 */
export function isAvailabilityStale(
  updatedAt: string | null | undefined,
  thresholdHours = 12
): boolean {
  if (!updatedAt) return true;
  const updatedMs = new Date(updatedAt).getTime();
  if (Number.isNaN(updatedMs)) return true;
  const diffHours = (Date.now() - updatedMs) / (1000 * 60 * 60);
  return diffHours > thresholdHours;
}

export function buildTelHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, "");
  return `tel:${cleaned}`;
}

export interface WhatsAppFareMessageParams {
  whatsappNumber: string;
  pickup: string;
  destination: string;
  distanceKm?: number | null;
  estimatedFare?: number | null;
  preferredDateTime?: string | null;
  lang?: "en" | "kn";
}

export function buildWhatsAppUrl({
  whatsappNumber,
  pickup,
  destination,
  distanceKm,
  estimatedFare,
  preferredDateTime,
}: WhatsAppFareMessageParams): string {
  const digits = whatsappNumber.replace(/\D/g, "");
  const parts: string[] = [
    `Hello, I need an auto from ${pickup} to ${destination}.`,
  ];

  if (distanceKm !== undefined && distanceKm !== null) {
    parts.push(`Estimated distance: ${distanceKm} km.`);
  }
  if (estimatedFare !== undefined && estimatedFare !== null) {
    parts.push(`Estimated fare shown: ₹${estimatedFare}.`);
  }
  if (preferredDateTime) {
    parts.push(`Preferred time: ${preferredDateTime}.`);
  }
  parts.push("Please confirm the fare and your availability.");

  const message = encodeURIComponent(parts.join(" "));
  return `https://wa.me/${digits}?text=${message}`;
}
