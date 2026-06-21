"use client";

import { motion } from "framer-motion";
import { GamePhase } from "@/types/game";

interface MoonPhaseProps {
  round: number;
  phase: GamePhase;
  size?: number;
}

/**
 * The village's moon — WolfTalk's signature visual motif.
 * It waxes fuller each passing night (capped), and glows gold in daylight,
 * violet-white at night. The "bite" taken out of the moon grows with each
 * round, visually encoding how many nights the village has survived.
 */
export function MoonPhase({ round, phase, size = 120 }: MoonPhaseProps) {
  const isNight = phase === "NIGHT" || phase === "NIGHT_RESULT";
  const isVoting = phase === "VOTING" || phase === "VOTE_RESULT";
  const phaseAmount = Math.min(round - 1, 5) * 0.08; // shadow grows with rounds survived

  const glowColor = isNight
    ? "rgba(167,139,250,0.55)"
    : isVoting
    ? "rgba(220,38,38,0.4)"
    : "rgba(212,175,106,0.45)";
  const moonFill = isNight ? "#E8E4F4" : isVoting ? "#F0D9D9" : "#F5E8C8";

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <motion.div
        className="absolute inset-0 rounded-full blur-2xl"
        style={{ background: glowColor }}
        animate={{ opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className="relative z-10"
      >
        <defs>
          <clipPath id="moonClip">
            <circle cx="50" cy="50" r="38" />
          </clipPath>
        </defs>
        <circle cx="50" cy="50" r="38" fill={moonFill} />
        <g clipPath="url(#moonClip)">
          <motion.circle
            cx={50 + phaseAmount * 90}
            cy="50"
            r="36"
            fill="#0B1120"
            initial={false}
            animate={{ cx: 50 + phaseAmount * 90 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
          />
          {/* craters */}
          <circle cx="38" cy="40" r="4" fill="rgba(11,17,32,0.12)" />
          <circle cx="58" cy="58" r="6" fill="rgba(11,17,32,0.10)" />
          <circle cx="45" cy="62" r="3" fill="rgba(11,17,32,0.10)" />
        </g>
      </svg>
    </div>
  );
}
