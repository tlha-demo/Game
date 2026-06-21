"use client";

import { motion } from "framer-motion";
import { Player } from "@/types/game";
import { ROLES } from "@/lib/roles";

interface PlayerDayProps {
  round: number;
  self: Player;
}

export function PlayerDay({ round, self }: PlayerDayProps) {
  const role = self.roleId ? ROLES[self.roleId] : null;

  return (
    <div className="flex flex-col items-center justify-center text-center px-6 py-10 min-h-dvh bg-village">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <span className="text-5xl">☀️</span>
        <h1 className="font-display text-2xl font-bold mt-3">Day {round}</h1>
        <p className="text-[var(--color-text-muted)] mt-2 max-w-xs">
          Talk with the other players. Look up at the big screen for the
          timer.
        </p>
      </motion.div>

      {role && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-10 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] px-6 py-4"
        >
          <p className="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
            Your role
          </p>
          <p className="font-display font-bold text-lg mt-1 flex items-center justify-center gap-2">
            <span>{role.emoji}</span>
            {role.name}
          </p>
        </motion.div>
      )}
    </div>
  );
}
