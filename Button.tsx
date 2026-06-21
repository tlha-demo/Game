"use client";

import { ButtonHTMLAttributes, forwardRef } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type Variant = "primary" | "danger" | "ghost" | "gold" | "outline";
type Size = "sm" | "md" | "lg" | "xl";

interface ButtonProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "color" | "onAnimationStart" | "onDragStart" | "onDragEnd" | "onDrag"
  > {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-[var(--color-primary)] text-white hover:bg-[#6d28d9] shadow-[0_0_24px_rgba(124,58,237,0.35)] border border-[#8b5cf6]/40",
  danger:
    "bg-[var(--color-danger)] text-white hover:bg-[#b91c1c] shadow-[0_0_24px_rgba(220,38,38,0.3)] border border-red-400/30",
  ghost:
    "bg-transparent text-[var(--color-text)] hover:bg-white/5 border border-white/10",
  gold: "bg-[var(--color-gold)] text-[#1a1206] hover:brightness-110 shadow-[0_0_24px_rgba(212,175,106,0.35)] border border-[#e8d4a8]/40",
  outline:
    "bg-transparent text-[var(--color-primary-light)] hover:bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/50",
};

const sizeClasses: Record<Size, string> = {
  sm: "px-4 py-2 text-sm rounded-lg",
  md: "px-6 py-3 text-base rounded-xl",
  lg: "px-8 py-4 text-lg rounded-xl",
  xl: "px-10 py-5 text-xl rounded-2xl",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      fullWidth,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <motion.button
        ref={ref}
        whileTap={disabled ? undefined : { scale: 0.96 }}
        whileHover={disabled ? undefined : { scale: 1.02 }}
        transition={{ duration: 0.15 }}
        disabled={disabled}
        className={cn(
          "font-display font-semibold tracking-wide transition-colors duration-200",
          "disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none",
          "active:translate-y-px select-none",
          variantClasses[variant],
          sizeClasses[size],
          fullWidth && "w-full",
          className
        )}
        {...props}
      >
        {children}
      </motion.button>
    );
  }
);

Button.displayName = "Button";
