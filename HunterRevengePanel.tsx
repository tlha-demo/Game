"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Player } from "@/types/game";
import { Button } from "@/components/ui/Button";
import { TargetPicker } from "@/components/player/TargetPicker";
import { applyHunterRevenge } from "@/lib/nightResolution";
import { applyPlayerUpdates } from "@/lib/firestore/players";
import { setRoundResult, updateRoom } from "@/lib/firestore/rooms";
import { checkWinCondition } from "@/lib/winCondition";

interface HunterRevengePanelProps {
  roomCode: string;
  self: Player;
  players: Player[];
  fromPhase: "NIGHT_RESULT" | "VOTE_RESULT";
}

export function HunterRevengePanel({
  roomCode,
  self,
  players,
  fromPhase,
}: HunterRevengePanelProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function handleConfirm(targetId: string | null) {
    setSubmitting(true);
    try {
      const updated = targetId
        ? applyHunterRevenge(players, targetId)
        : players;

      await applyPlayerUpdates(roomCode, updated);

      const winner = checkWinCondition(updated);
      if (winner) {
        await updateRoom(roomCode, { phase: "GAME_OVER", winningTeam: winner });
      } else {
        await setRoundResult(roomCode, null, null);
      }
      setDone(true);
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="flex flex-col items-center text-center px-6 py-10 min-h-dvh bg-village bg-village-night">
        <span className="text-5xl mb-3">🏹</span>
        <h1 className="font-display text-2xl font-bold">Shot fired</h1>
        <p className="text-[var(--color-text-muted)] mt-2">
          Wait for the host to continue the game.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center text-center px-6 py-10 min-h-dvh bg-village bg-village-night">
      <span className="text-5xl mb-3">🏹</span>
      <h1 className="font-display text-2xl font-bold">You have died, Hunter</h1>
      <p className="text-[var(--color-text-muted)] mt-2 mb-8 max-w-xs">
        Choose one player to take down with you. Or let them live.
      </p>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full">
        <TargetPicker
          players={players}
          selectedId={selected}
          onSelect={setSelected}
          excludeId={self.id}
          disabled={submitting}
        />
      </motion.div>

      <div className="flex flex-col gap-3 mt-8 w-full max-w-xs">
        <Button
          variant="danger"
          size="lg"
          disabled={!selected || submitting}
          onClick={() => selected && handleConfirm(selected)}
        >
          {submitting ? "Confirming…" : "Take Them With Me"}
        </Button>
        <Button
          variant="ghost"
          disabled={submitting}
          onClick={() => handleConfirm(null)}
        >
          Let Them Live
        </Button>
      </div>
      <p className="sr-only">{fromPhase}</p>
    </div>
  );
}
