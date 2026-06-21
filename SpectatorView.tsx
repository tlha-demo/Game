"use client";

import { motion } from "framer-motion";
import { Player } from "@/types/game";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import { ROLES } from "@/lib/roles";

interface SpectatorViewProps {
  players: Player[];
}

export function SpectatorView({ players }: SpectatorViewProps) {
  const others = players.filter((p) => !p.isHost);

  return (
    <div className="flex flex-col items-center px-6 py-10 min-h-dvh bg-village">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <span className="text-4xl">👻</span>
        <h1 className="font-display text-xl font-bold mt-2">You are spectating</h1>
        <p className="text-[var(--color-text-muted)] text-sm mt-1 max-w-xs">
          You can see every role now. Stay quiet — don&apos;t tell the living
          players what you know.
        </p>
      </motion.div>

      <div className="mt-8 w-full max-w-sm flex flex-col gap-2.5">
        {others.map((p) => {
          const role = p.roleId ? ROLES[p.roleId] : null;
          const isWolf = role?.team === "WOLF";
          return (
            <div
              key={p.id}
              className={`flex items-center justify-between rounded-xl border px-4 py-3 ${
                p.status === "DEAD"
                  ? "border-[var(--color-border)] bg-[var(--color-bg-deep)] opacity-60"
                  : isWolf
                  ? "border-[var(--color-danger)]/30 bg-[var(--color-danger)]/5"
                  : "border-[var(--color-border)] bg-[var(--color-card)]"
              }`}
            >
              <div className="flex items-center gap-3">
                <PlayerAvatar player={p} size="sm" />
                <span className="font-medium text-sm">{p.nickname}</span>
              </div>
              <span className="text-sm flex items-center gap-1.5">
                <span>{role?.emoji}</span>
                <span className="text-[var(--color-text-muted)]">
                  {role?.name}
                </span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
