"use client";

import { useEffect, useState, useRef } from "react";
import { cn } from "@/lib/utils";

interface CountdownTimerProps {
  durationSec: number;
  startedAt: number; // epoch ms when the timer started
  onExpire?: () => void;
  size?: "sm" | "lg";
  className?: string;
}

export function CountdownTimer({
  durationSec,
  startedAt,
  onExpire,
  size = "lg",
  className,
}: CountdownTimerProps) {
  const [remaining, setRemaining] = useState(durationSec);
  const expiredRef = useRef(false);

  useEffect(() => {
    expiredRef.current = false;
    const tick = () => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      const left = Math.max(0, durationSec - elapsed);
      setRemaining(left);
      if (left <= 0 && !expiredRef.current) {
        expiredRef.current = true;
        onExpire?.();
      }
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startedAt, durationSec]);

  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const pct = Math.max(0, Math.min(1, remaining / durationSec));
  const isLow = remaining <= 10;

  if (size === "sm") {
    return (
      <span
        className={cn(
          "font-display font-bold tabular-nums",
          isLow ? "text-[var(--color-danger)]" : "text-[var(--color-text)]",
          className
        )}
      >
        {mins}:{secs.toString().padStart(2, "0")}
      </span>
    );
  }

  const radius = 54;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)}>
      <svg width={140} height={140} className="-rotate-90">
        <circle
          cx={70}
          cy={70}
          r={radius}
          fill="none"
          stroke="var(--color-border)"
          strokeWidth={6}
        />
        <circle
          cx={70}
          cy={70}
          r={radius}
          fill="none"
          stroke={isLow ? "var(--color-danger)" : "var(--color-primary-light)"}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - pct)}
          style={{ transition: "stroke-dashoffset 1s linear" }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span
          className={cn(
            "font-display text-3xl font-bold tabular-nums",
            isLow && "text-[var(--color-danger)] animate-pulse-glow"
          )}
        >
          {mins}:{secs.toString().padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}
