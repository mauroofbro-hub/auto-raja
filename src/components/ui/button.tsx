import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717] disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        brand:
          "bg-[#FFC928] text-[#171717] hover:bg-[#F0B814] active:bg-[#E5AD0C] border border-[#E6B21A]",
        primary:
          "bg-[#171717] text-white hover:bg-[#2E2E2E] active:bg-[#000000]",
        whatsapp:
          "bg-[#15803D] text-white hover:bg-[#166534] active:bg-[#14532D]",
        outline:
          "border border-[#E5E7EB] bg-white text-[#171717] hover:bg-[#F6F7F8]",
        ghost: "text-[#171717] hover:bg-[#F6F7F8]",
      },
      size: {
        sm: "h-10 px-3.5 text-sm",
        md: "h-11 px-4 text-sm sm:text-base",
        lg: "h-12 px-6 text-base",
      },
    },
    defaultVariants: {
      variant: "brand",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { buttonVariants };
