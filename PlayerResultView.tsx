"use client";

import { motion } from "framer-motion";
import { Player, RoundResult } from "@/types/game";
import { ROLES } from "@/lib/roles";

interface PlayerResultViewProps {
  result: RoundResult;
  self: Player;
  players: Player[];
  kind: "NIGHT" | "VOTE";
}

export function PlayerResultView({
  result,
  self,
  players,
  kind,
}: PlayerResultViewProps) {
  const deadIds =
    kind === "NIGHT"
      ? result.nightDeaths.map((d) => d.playerId)
      : result.voteResult?.eliminatedPlayerId
      ? [result.voteResult.eliminatedPlayerId]
      : [];

  const iJustDied = deadIds.includes(self.id) && self.status === "DEAD";

  if (iJustDied) {
    return (
      <div className="flex flex-col items-center justify-center text-center px-6 py-10 min-h-dvh bg-village bg-village-night">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <span className="text-6xl">💀</span>
          <h1 className="font-display text-2xl font-bold mt-4">
            You have been eliminated
          </h1>
          <p className="text-[var(--color-text-muted)] mt-2 max-w-xs">
            You are now a spectator. You can see every role, but you cannot
            vote or act anymore.
          </p>
        </motion.div>
      </div>
    );
  }

  const noDeaths = deadIds.length === 0;

  return (
    <div className="flex flex-col items-center justify-center text-center px-6 py-10 min-h-dvh bg-village">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <span className="text-5xl">{kind === "NIGHT" ? "🌅" : "⚖️"}</span>
        <h1 className="font-display text-xl font-bold mt-3">
          {kind === "NIGHT" ? "Morning has come" : "The vote is in"}
        </h1>

        {noDeaths ? (
          <p className="text-[var(--color-text-muted)] mt-3 max-w-xs">
            {kind === "NIGHT" ? "No one died last night." : "No one was eliminated."}
          </p>
        ) : (
          <div className="mt-4 flex flex-col gap-2">
            {deadIds.map((id) => {
              const p = players.find((pl) => pl.id === id);
              const role = p?.roleId ? ROLES[p.roleId] : null;
              return (
                <p key={id} className="text-[var(--color-text)]">
                  <span className="font-display font-bold">{p?.nickname}</span>{" "}
                  was the{" "}
                  <span className="text-[var(--color-primary-light)]">
                    {role?.name}
                  </span>
                </p>
              );
            })}
          </div>
        )}

        <p className="mt-6 text-xs text-[var(--color-text-muted)]">
          Look at the big screen to continue.
        </p>
      </motion.div>
    </div>
  );
}
