"use client";

import React, { useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/language-provider";
import { formatTimeIST, isAvailabilityStale } from "@/lib/utils";
import type { AvailabilityStatusRecord } from "@/types/database";
import { cn } from "@/lib/utils";

interface AvailabilityBadgeProps {
  availability: AvailabilityStatusRecord;
  compact?: boolean;
}

export function AvailabilityBadge({
  availability,
  compact = false,
}: AvailabilityBadgeProps) {
  const { t } = useLanguage();
  const [stale, setStale] = useState(false);

  useEffect(() => {
    setStale(isAvailabilityStale(availability.updated_at, 12));
  }, [availability.updated_at]);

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
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold",
        boxClass
      )}
    >
      <span className={cn("h-2 w-2 rounded-full shrink-0", dotClass)} />
      <span>{label}</span>
      {!compact && !stale && availability.updated_at && (
        <span className="hidden sm:inline font-normal opacity-80">
          · {t.availability.lastUpdated} {formatTimeIST(availability.updated_at)}
        </span>
      )}
    </div>
  );
}
