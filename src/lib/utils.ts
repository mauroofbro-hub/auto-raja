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
  tripType?: "one_way" | "round_trip";
  rideDate?: string | null;
  pickupTime?: string | null;
  waitingLabel?: string | null;
  returnOptionLabel?: string | null;
  landmark?: string | null;
  preferredDateTime?: string | null;
  lang?: "en" | "kn";
}

export function buildWhatsAppUrl({
  whatsappNumber,
  pickup,
  destination,
  distanceKm,
  estimatedFare,
  tripType,
  rideDate,
  pickupTime,
  waitingLabel,
  returnOptionLabel,
  landmark,
  preferredDateTime,
}: WhatsAppFareMessageParams): string {
  const digits = whatsappNumber.replace(/\D/g, "");
  const lines: string[] = [
    "Hello, I would like to request an autorickshaw.",
    "",
    `Pickup: ${pickup}`,
    `Destination: ${destination}`,
  ];

  if (landmark) {
    lines.push(`Landmark: ${landmark}`);
  }
  if (tripType) {
    lines.push(`Trip Type: ${tripType === "round_trip" ? "Round Trip" : "One Way"}`);
  }
  if (returnOptionLabel) {
    lines.push(`Return Option: ${returnOptionLabel}`);
  }
  if (rideDate) {
    lines.push(`Date: ${rideDate}`);
  }
  if (pickupTime) {
    lines.push(`Pickup Time: ${pickupTime}`);
  } else if (preferredDateTime) {
    lines.push(`Preferred Time: ${preferredDateTime}`);
  }
  if (waitingLabel) {
    lines.push(`Waiting: ${waitingLabel}`);
  }
  if (distanceKm !== undefined && distanceKm !== null) {
    lines.push(`Est. Distance: ${distanceKm} km`);
  }
  if (estimatedFare !== undefined && estimatedFare !== null) {
    lines.push(`Estimated Fare: ₹${estimatedFare}`);
  }
  lines.push("");
  lines.push("Please confirm availability and final fare.");

  const message = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${digits}?text=${message}`;
}

export function buildVCardContent(params: {
  driverName: string;
  businessName: string;
  phone: string;
  websiteUrl?: string | null;
}): string {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${params.driverName} (${params.businessName})`,
    `ORG:${params.businessName}`,
    `TEL;TYPE=CELL:${params.phone}`,
  ];
  if (params.websiteUrl && !params.websiteUrl.includes("localhost")) {
    lines.push(`URL:${params.websiteUrl}`);
  }
  lines.push("END:VCARD");
  return lines.join("\r\n");
}
