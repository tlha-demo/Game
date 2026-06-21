"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Player, RoundResult } from "@/types/game";
import { Button } from "@/components/ui/Button";
import { ROLES } from "@/lib/roles";

interface HostResultProps {
  result: RoundResult;
  players: Player[];
  kind: "NIGHT" | "VOTE";
  pendingHunterRevenge: string | null;
  onContinue: () => void;
  continueLabel: string;
}

function playerName(players: Player[], id: string) {
  return players.find((p) => p.id === id)?.nickname ?? "Unknown";
}

export function HostResult({
  result,
  players,
  kind,
  pendingHunterRevenge,
  onContinue,
  continueLabel,
}: HostResultProps) {
  const deadIds =
    kind === "NIGHT"
      ? result.nightDeaths.map((d) => d.playerId)
      : result.voteResult?.eliminatedPlayerId
      ? [result.voteResult.eliminatedPlayerId]
      : [];

  const noDeaths = deadIds.length === 0;

  return (
    <div className="flex flex-col items-center w-full max-w-2xl mx-auto px-8 py-10">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="font-display text-3xl font-black tracking-wide">
          {kind === "NIGHT" ? "🌅 What Happened Last Night" : "⚖️ The Village Has Spoken"}
        </h1>
      </motion.div>

      <div className="mt-8 w-full flex flex-col gap-4">
        {noDeaths ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-2xl border border-[var(--color-success)]/40 bg-[var(--color-success)]/10 p-6 text-center"
          >
            <p className="text-2xl mb-2">🌿</p>
            <p className="font-display text-lg font-bold text-[var(--color-success)]">
              {kind === "NIGHT" ? "No one died tonight." : "No one was eliminated."}
            </p>
            <p className="text-sm text-[var(--color-text-muted)] mt-1">
              {kind === "NIGHT"
                ? "The doctor or bodyguard may have saved someone."
                : "The vote was tied, or everyone chose to skip."}
            </p>
          </motion.div>
        ) : (
          <AnimatePresence>
            {deadIds.map((id, idx) => {
              const player = players.find((p) => p.id === id);
              const role = player?.roleId ? ROLES[player.roleId] : null;
              return (
                <motion.div
                  key={id}
                  initial={{ opacity: 0, y: 20, rotateX: -20 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  transition={{ delay: idx * 0.3, duration: 0.5 }}
                  className="rounded-2xl border border-[var(--color-danger)]/40 bg-[var(--color-danger)]/10 p-6 text-center"
                >
                  <p className="text-2xl mb-2">💀</p>
                  <p className="font-display text-xl font-bold">
                    {player?.nickname ?? "Unknown"}
                  </p>
                  <p className="text-sm text-[var(--color-text-muted)] mt-1">
                    has been eliminated
                  </p>
                  {role && (
                    <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-[var(--color-bg-deep)] px-4 py-1.5 text-sm font-display font-bold">
                      <span>{role.emoji}</span>
                      {role.name}
                    </p>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}

        {kind === "NIGHT" && result.nightSaves.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-center text-sm text-[var(--color-text-muted)] mt-2"
          >
            🛡️ Someone was protected and survived.
          </motion.div>
        )}
      </div>

      {pendingHunterRevenge ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-8 text-center rounded-xl border border-[var(--color-gold)]/40 bg-[var(--color-gold)]/10 px-5 py-4"
        >
          <p className="font-display font-bold text-[var(--color-gold)]">
            🏹 {playerName(players, pendingHunterRevenge)} was the Hunter!
          </p>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">
            Waiting for their revenge shot on their phone…
          </p>
        </motion.div>
      ) : (
        <Button variant="primary" size="lg" className="mt-10" onClick={onContinue}>
          {continueLabel}
        </Button>
      )}
    </div>
  );
}
