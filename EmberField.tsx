"use client";

import { useMemo } from "react";

interface EmberFieldProps {
  count?: number;
}

export function EmberField({ count = 14 }: EmberFieldProps) {
  const embers = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 8,
        duration: 6 + Math.random() * 6,
        scale: 0.5 + Math.random() * 1,
      })),
    [count]
  );

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      aria-hidden="true"
    >
      {embers.map((e) => (
        <span
          key={e.id}
          className="ember"
          style={{
            left: `${e.left}%`,
            animationDelay: `${e.delay}s`,
            animationDuration: `${e.duration}s`,
            transform: `scale(${e.scale})`,
          }}
        />
      ))}
    </div>
  );
}
