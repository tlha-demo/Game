"use client";

import { motion } from "framer-motion";
import { Player } from "@/types/game";
import { ROLES } from "@/lib/roles";

interface PlayerNightWaitingProps {
  round: number;
  self: Player;
}

export function PlayerNightWaiting({ round, self }: PlayerNightWaitingProps) {
  const role = self.roleId ? ROLES[self.roleId] : null;

  return (
    <div className="flex flex-col items-center justify-center text-center px-6 py-10 min-h-dvh bg-village bg-village-night">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center"
      >
        <span className="text-5xl">🌙</span>
        <h1 className="font-display text-2xl font-bold mt-3">Night {round}</h1>
        <p className="text-[var(--color-text-muted)] mt-2 max-w-xs">
          Close your eyes. You have no action tonight.
        </p>
        {role && (
          <p className="mt-6 text-sm text-[var(--color-text-muted)] flex items-center gap-2">
            <span>{role.emoji}</span> You are the {role.name}
          </p>
        )}
      </motion.div>
    </div>
  );
}
