"use client";

import { motion } from "framer-motion";
import { Player, WinningTeam } from "@/types/game";
import { Button } from "@/components/ui/Button";
import { ROLES } from "@/lib/roles";

interface GameOverScreenProps {
  winningTeam: WinningTeam;
  players: Player[];
  isHost: boolean;
  onPlayAgain?: () => void;
}

export function GameOverScreen({
  winningTeam,
  players,
  isHost,
  onPlayAgain,
}: GameOverScreenProps) {
  const wolfWin = winningTeam === "WOLF";

  return (
    <div className="relative flex flex-col items-center w-full max-w-3xl mx-auto px-8 py-12 overflow-hidden">
      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 100, damping: 12 }}
        className="text-center"
      >
        <p className="text-6xl mb-4">{wolfWin ? "🐺" : "🏆"}</p>
        <h1
          className={`font-display text-4xl sm:text-5xl font-black tracking-wide ${
            wolfWin ? "text-[var(--color-danger)]" : "text-[var(--color-gold)]"
          }`}
        >
          {wolfWin ? "The Wolves Win" : "The Village Wins"}
        </h1>
        <p className="text-[var(--color-text-muted)] mt-3 max-w-md mx-auto">
          {wolfWin
            ? "The wolves have taken over the village. Better luck next time, villagers."
            : "Every wolf has been found. The village is safe again."}
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mt-10 w-full"
      >
        <p className="text-center text-sm font-semibold uppercase tracking-wider text-[var(--color-text-muted)] mb-4">
          Final Roles
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {players
            .filter((p) => !p.isHost)
            .map((p, idx) => {
              const role = p.roleId ? ROLES[p.roleId] : null;
              const survived = p.status === "ALIVE";
              return (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 + idx * 0.05 }}
                  className={`rounded-xl border px-4 py-3 text-center ${
                    survived
                      ? "border-[var(--color-success)]/30 bg-[var(--color-success)]/5"
                      : "border-[var(--color-border)] bg-[var(--color-bg-deep)] opacity-70"
                  }`}
                >
                  <p className="text-2xl">{role?.emoji ?? "❓"}</p>
                  <p className="font-medium text-sm mt-1">{p.nickname}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    {role?.name ?? "Unknown"}
                  </p>
                  {!survived && <p className="text-xs mt-0.5">💀</p>}
                </motion.div>
              );
            })}
        </div>
      </motion.div>

      {isHost && onPlayAgain && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <Button variant="gold" size="lg" className="mt-10" onClick={onPlayAgain}>
            🔄 Play Again
          </Button>
        </motion.div>
      )}
    </div>
  );
}
