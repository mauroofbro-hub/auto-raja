import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
  {
    variants: {
      variant: {
        default: "border-[#E5E7EB] bg-[#F6F7F8] text-[#171717]",
        success: "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]",
        warning: "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]",
        neutral: "border-[#E5E7EB] bg-white text-[#667085]",
        brand: "border-[#E6B21A] bg-[#FFC928] text-[#171717]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
