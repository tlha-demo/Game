"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Player } from "@/types/game";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import { getRoleCountsSummary } from "@/lib/roleBalancing";
import { ROLES } from "@/lib/roles";

interface HostLobbyProps {
  roomCode: string;
  players: Player[];
  onStart: () => void;
  starting: boolean;
}

const MIN_PLAYERS = 5;
const MAX_PLAYERS = 15;

export function HostLobby({ roomCode, players, onStart, starting }: HostLobbyProps) {
  const count = players.length;
  const canStart = count >= MIN_PLAYERS && count <= MAX_PLAYERS;
  const roleCounts = canStart ? getRoleCountsSummary(count) : null;

  return (
    <div className="flex flex-col items-center w-full max-w-5xl mx-auto px-8 py-10">
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="font-display text-sm tracking-[0.3em] text-[var(--color-text-muted)] uppercase mb-3"
      >
        Room Code
      </motion.p>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 120, damping: 14 }}
        className="font-display text-7xl sm:text-8xl font-black tracking-[0.25em] text-[var(--color-gold)] drop-shadow-[0_0_30px_rgba(212,175,106,0.4)] mb-2"
      >
        {roomCode}
      </motion.div>
      <p className="text-[var(--color-text-muted)] text-sm mb-10">
        Players join at this site → tap &quot;Join Room&quot; → enter this code
      </p>

      <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-lg font-bold">
              Players in the Village
            </h2>
            <span
              className={`font-display text-xl font-bold ${
                canStart ? "text-[var(--color-success)]" : "text-[var(--color-text-muted)]"
              }`}
            >
              {count} / {MAX_PLAYERS}
            </span>
          </div>

          {count === 0 ? (
            <div className="py-12 text-center text-[var(--color-text-muted)]">
              Waiting for players to join…
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
              <AnimatePresence>
                {players.map((p) => (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, scale: 0.8, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="flex flex-col items-center gap-2"
                  >
                    <PlayerAvatar player={p} size="lg" />
                    <span className="text-sm font-medium truncate max-w-[80px] text-center">
                      {p.nickname}
                    </span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          {count > 0 && count < MIN_PLAYERS && (
            <p className="mt-6 text-sm text-[var(--color-text-muted)] text-center">
              Need at least {MIN_PLAYERS} players to start ({MIN_PLAYERS - count} more).
            </p>
          )}
          {count > MAX_PLAYERS && (
            <p className="mt-6 text-sm text-[var(--color-danger)] text-center">
              Too many players. WolfTalk supports up to {MAX_PLAYERS}.
            </p>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="font-display text-lg font-bold mb-4">
            Roles for {count || "?"} Players
          </h2>
          {roleCounts ? (
            <ul className="flex flex-col gap-2.5">
              {Object.entries(roleCounts).map(([roleId, n]) => (
                <li
                  key={roleId}
                  className="flex items-center justify-between text-sm bg-[var(--color-bg-deep)] rounded-lg px-3 py-2"
                >
                  <span className="flex items-center gap-2">
                    <span>{ROLES[roleId as keyof typeof ROLES].emoji}</span>
                    {ROLES[roleId as keyof typeof ROLES].name}
                  </span>
                  <span className="font-display font-bold text-[var(--color-primary-light)]">
                    ×{n}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[var(--color-text-muted)]">
              Roles will appear once {MIN_PLAYERS}+ players join.
            </p>
          )}
        </Card>
      </div>

      <Button
        variant="gold"
        size="xl"
        className="mt-10"
        disabled={!canStart || starting}
        onClick={onStart}
      >
        {starting ? "Starting…" : "🌙 Start Game"}
      </Button>
    </div>
  );
}
