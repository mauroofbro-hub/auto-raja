"use client";

import React, { useSyncExternalStore } from "react";
import { useLanguage } from "@/components/providers/language-provider";
import { formatTimeIST, isAvailabilityStale } from "@/lib/utils";
import type { AvailabilityStatusRecord } from "@/types/database";
import { cn } from "@/lib/utils";

interface AvailabilityBadgeProps {
  availability: AvailabilityStatusRecord;
  compact?: boolean;
  darkSurface?: boolean;
}

const emptySubscribe = () => () => {};

export function AvailabilityBadge({
  availability,
  compact = false,
  darkSurface = false,
}: AvailabilityBadgeProps) {
  const { t } = useLanguage();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const stale = isClient ? isAvailabilityStale(availability.updated_at, 12) : false;

  let label = t.availability.available;
  let dotClass = "bg-[#15803D]";
  let boxClass = "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]";

  if (stale) {
    label = t.availability.stale;
    dotClass = "bg-[#667085]";
    boxClass = "border-[#E5E7EB] bg-[#F6F7F8] text-[#667085]";
  } else if (availability.status === "on_ride") {
    label = t.availability.on_ride;
    dotClass = "bg-[#D97706]";
    boxClass = "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]";
  } else if (availability.status === "offline") {
    label = t.availability.offline;
    dotClass = "bg-[#667085]";
    boxClass = "border-[#E5E7EB] bg-[#F6F7F8] text-[#667085]";
  }

  return (
    <div className="inline-flex flex-wrap items-center gap-3">
      <div
        className={cn(
          "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-semibold",
          boxClass
        )}
      >
        <span className={cn("h-2.5 w-2.5 rounded-full shrink-0", dotClass)} />
        <span>{label}</span>
      </div>
      {!compact && !stale && isClient && availability.updated_at && (
        <span
          className={cn(
            "text-xs sm:text-sm font-medium",
            darkSurface ? "text-[#E5E7EB]" : "text-[#667085]"
          )}
        >
          {t.availability.lastUpdated} {formatTimeIST(availability.updated_at)}
        </span>
      )}
    </div>
  );
}
