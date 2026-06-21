"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Player, Vote } from "@/types/game";
import { Button } from "@/components/ui/Button";
import { TargetPicker } from "@/components/player/TargetPicker";
import { submitVote } from "@/lib/firestore/actions";

interface VotingPanelProps {
  roomCode: string;
  round: number;
  self: Player;
  players: Player[];
  myVote: Vote | undefined;
}

export function VotingPanel({
  roomCode,
  round,
  self,
  players,
  myVote,
}: VotingPanelProps) {
  const [selected, setSelected] = useState<string | null>(
    myVote?.targetPlayerId ?? null
  );
  const [submitted, setSubmitted] = useState(Boolean(myVote));
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (myVote) {
      setSelected(myVote.targetPlayerId);
      setSubmitted(true);
    }
  }, [myVote]);

  async function handleVote(targetId: string | null) {
    setSubmitting(true);
    try {
      await submitVote(roomCode, round, self.id, targetId);
      setSelected(targetId);
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center text-center px-6 py-10 min-h-dvh bg-village">
        <span className="text-5xl mb-3">🗳️</span>
        <h1 className="font-display text-2xl font-bold">Vote Submitted</h1>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-8 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 max-w-xs"
        >
          <p className="text-sm text-[var(--color-text-muted)]">You voted for</p>
          <p className="font-display font-bold text-lg mt-1">
            {selected
              ? players.find((p) => p.id === selected)?.nickname
              : "Skip"}
          </p>
        </motion.div>
        <p className="mt-6 text-xs text-[var(--color-text-muted)]">
          Wait for the others to finish voting.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center text-center px-6 py-10 min-h-dvh bg-village">
      <span className="text-5xl mb-3">⚖️</span>
      <h1 className="font-display text-2xl font-bold">Who do you vote for?</h1>
      <p className="text-[var(--color-text-muted)] mt-2 mb-8">
        Choose the player you think is a wolf.
      </p>

      <TargetPicker
        players={players}
        selectedId={selected}
        onSelect={(id) => setSelected(id)}
        excludeId={self.id}
        disabled={submitting}
      />

      <div className="flex flex-col gap-3 mt-8 w-full max-w-xs">
        <Button
          variant="danger"
          size="lg"
          disabled={!selected || submitting}
          onClick={() => selected && handleVote(selected)}
        >
          {submitting ? "Submitting…" : "Submit Vote"}
        </Button>
        <Button
          variant="ghost"
          disabled={submitting}
          onClick={() => handleVote(null)}
        >
          Skip Vote
        </Button>
      </div>
    </div>
  );
}
