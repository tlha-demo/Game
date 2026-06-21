"use client";

import { motion } from "framer-motion";
import { Player, Vote } from "@/types/game";
import { Button } from "@/components/ui/Button";
import { CountdownTimer } from "@/components/ui/CountdownTimer";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";

interface HostVotingProps {
  players: Player[];
  votes: Vote[];
  durationSec: number;
  startedAt: number;
  onReveal: () => void;
  revealing: boolean;
}

export function HostVoting({
  players,
  votes,
  durationSec,
  startedAt,
  onReveal,
  revealing,
}: HostVotingProps) {
  const alive = players.filter((p) => p.status === "ALIVE");
  const votedIds = new Set(votes.map((v) => v.voterPlayerId));
  const allVoted = alive.every((p) => votedIds.has(p.id));

  return (
    <div className="flex flex-col items-center w-full max-w-3xl mx-auto px-8 py-10">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="font-display text-4xl font-black tracking-wide text-[var(--color-danger)]">
          🗳️ VOTING
        </h1>
        <p className="text-[var(--color-text-muted)] mt-2 text-center">
          Who do you think is a wolf? Vote on your phone now.
        </p>
      </motion.div>

      <div className="mt-8">
        <CountdownTimer durationSec={durationSec} startedAt={startedAt} />
      </div>

      <div className="mt-10 w-full">
        <p className="text-center text-sm font-semibold uppercase tracking-wider text-[var(--color-text-muted)] mb-4">
          {votedIds.size} / {alive.length} voted
        </p>
        <div className="flex flex-wrap justify-center gap-5">
          {alive.map((p) => {
            const hasVoted = votedIds.has(p.id);
            return (
              <div key={p.id} className="flex flex-col items-center gap-2">
                <div className="relative">
                  <PlayerAvatar player={p} size="lg" />
                  {hasVoted && (
                    <span className="absolute -bottom-1 -right-1 text-lg">✅</span>
                  )}
                </div>
                <span className="text-sm font-medium">{p.nickname}</span>
              </div>
            );
          })}
        </div>
      </div>

      <Button
        variant="danger"
        size="lg"
        className="mt-12"
        disabled={!allVoted || revealing}
        onClick={onReveal}
      >
        {revealing
          ? "Counting votes…"
          : allVoted
          ? "⚖️ Reveal Result"
          : "Waiting for votes…"}
      </Button>
    </div>
  );
}
