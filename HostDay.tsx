"use client";

import { motion } from "framer-motion";
import { Player } from "@/types/game";
import { Button } from "@/components/ui/Button";
import { CountdownTimer } from "@/components/ui/CountdownTimer";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import { MoonPhase } from "@/components/ui/MoonPhase";

interface HostDayProps {
  round: number;
  players: Player[];
  durationSec: number;
  startedAt: number;
  onOpenVoting: () => void;
}

export function HostDay({
  round,
  players,
  durationSec,
  startedAt,
  onOpenVoting,
}: HostDayProps) {
  const alive = players.filter((p) => p.status === "ALIVE");
  const dead = players.filter((p) => p.status === "DEAD");

  return (
    <div className="flex flex-col items-center w-full max-w-5xl mx-auto px-8 py-10">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center"
      >
        <MoonPhase round={round} phase="DAY" size={88} />
        <h1 className="font-display text-4xl font-black mt-4 tracking-wide">
          ☀️ DAY {round}
        </h1>
        <p className="text-[var(--color-text-muted)] mt-2 text-center max-w-md">
          Discuss with the other players. Decide who you think is a wolf.
        </p>
      </motion.div>

      <div className="mt-8">
        <CountdownTimer durationSec={durationSec} startedAt={startedAt} />
      </div>

      <div className="mt-10 w-full">
        <p className="text-center text-sm font-semibold uppercase tracking-wider text-[var(--color-text-muted)] mb-4">
          Alive — {alive.length}
        </p>
        <div className="flex flex-wrap justify-center gap-5">
          {alive.map((p) => (
            <div key={p.id} className="flex flex-col items-center gap-2">
              <PlayerAvatar player={p} size="lg" />
              <span className="text-sm font-medium">{p.nickname}</span>
            </div>
          ))}
        </div>
      </div>

      {dead.length > 0 && (
        <div className="mt-8 w-full">
          <p className="text-center text-sm font-semibold uppercase tracking-wider text-[var(--color-text-muted)] mb-4">
            Spectating
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            {dead.map((p) => (
              <div key={p.id} className="flex flex-col items-center gap-1.5">
                <PlayerAvatar player={p} size="sm" />
                <span className="text-xs text-[var(--color-text-muted)]">
                  {p.nickname}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <Button variant="danger" size="lg" className="mt-12" onClick={onOpenVoting}>
        🗳️ Open Voting
      </Button>
    </div>
  );
}
