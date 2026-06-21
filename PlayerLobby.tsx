"use client";

import { motion } from "framer-motion";
import { Player } from "@/types/game";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";

interface PlayerLobbyProps {
  roomCode: string;
  players: Player[];
  self: Player | undefined;
}

export function PlayerLobby({ roomCode, players, self }: PlayerLobbyProps) {
  const others = players.filter((p) => !p.isHost);

  return (
    <div className="flex flex-col items-center px-6 py-10 min-h-dvh bg-village text-center">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <span className="text-4xl">🕯️</span>
        <h1 className="font-display text-xl font-bold mt-3">
          You&apos;re in, {self?.nickname ?? "friend"}!
        </h1>
        <p className="text-[var(--color-text-muted)] text-sm mt-1">
          Room <span className="font-display font-bold text-[var(--color-gold)]">{roomCode}</span>
        </p>
        <p className="text-[var(--color-text-muted)] text-sm mt-4 max-w-xs">
          Waiting for the host to start the game…
        </p>
      </motion.div>

      <div className="mt-8 grid grid-cols-4 gap-4">
        {others.map((p) => (
          <div key={p.id} className="flex flex-col items-center gap-1.5">
            <PlayerAvatar player={p} size="md" />
            <span className="text-xs font-medium truncate max-w-[60px]">
              {p.nickname}
            </span>
          </div>
        ))}
      </div>

      <p className="mt-8 text-xs text-[var(--color-text-muted)]">
        {others.length} player{others.length === 1 ? "" : "s"} in the room
      </p>
    </div>
  );
}
