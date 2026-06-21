"use client";

import { motion } from "framer-motion";
import { Player, NightAction, RoleId } from "@/types/game";
import { Button } from "@/components/ui/Button";
import { MoonPhase } from "@/components/ui/MoonPhase";
import { ROLES } from "@/lib/roles";

interface HostNightProps {
  round: number;
  players: Player[];
  actions: NightAction[];
  onResolve: () => void;
  resolving: boolean;
}

function getActiveNightRoles(players: Player[]): RoleId[] {
  const roleIds = new Set<RoleId>();
  for (const p of players) {
    if (p.status === "ALIVE" && p.roleId && ROLES[p.roleId].hasNightAction) {
      roleIds.add(p.roleId);
    }
  }
  return Array.from(roleIds).sort(
    (a, b) => (ROLES[a].nightOrder ?? 99) - (ROLES[b].nightOrder ?? 99)
  );
}

export function HostNight({
  round,
  players,
  actions,
  onResolve,
  resolving,
}: HostNightProps) {
  const activeRoles = getActiveNightRoles(players);

  const roleHasActed = (roleId: RoleId) => {
    const actorsForRole = players.filter(
      (p) => p.status === "ALIVE" && p.roleId === roleId
    );
    if (roleId === "WITCH") {
      // Witch acted if she submitted heal or poison or used both potions already
      const witch = actorsForRole[0];
      if (!witch) return true;
      const healDone = witch.witchHealUsed || actions.some((a) => a.id.endsWith("_heal"));
      const poisonDone = witch.witchPoisonUsed || actions.some((a) => a.id.endsWith("_poison"));
      return actions.some((a) => a.roleId === "WITCH") || (healDone && poisonDone);
    }
    return actorsForRole.every((actor) =>
      actions.some((a) => a.roleId === roleId && a.actorPlayerId === actor.id)
    );
  };

  const allActed = activeRoles.every((r) => roleHasActed(r));

  return (
    <div className="bg-village-night flex flex-col items-center w-full max-w-4xl mx-auto px-8 py-10 min-h-[60vh] justify-center">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center"
      >
        <MoonPhase round={round} phase="NIGHT" size={110} />
        <h1 className="font-display text-4xl font-black mt-4 tracking-wide text-[var(--color-primary-light)]">
          🌙 NIGHT {round}
        </h1>
        <p className="text-[var(--color-text-muted)] mt-2 text-center max-w-md">
          Everyone close your eyes. Special roles, check your phone now.
        </p>
      </motion.div>

      <div className="mt-10 w-full max-w-sm flex flex-col gap-3">
        {activeRoles.length === 0 ? (
          <p className="text-center text-[var(--color-text-muted)] text-sm">
            No night actions this round.
          </p>
        ) : (
          activeRoles.map((roleId) => {
            const done = roleHasActed(roleId);
            return (
              <div
                key={roleId}
                className="flex items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]/60 px-4 py-3"
              >
                <span className="flex items-center gap-2 text-sm font-medium">
                  <span>{ROLES[roleId].emoji}</span>
                  {ROLES[roleId].name}
                </span>
                <span
                  className={`text-xs font-display font-bold uppercase tracking-wider ${
                    done ? "text-[var(--color-success)]" : "text-[var(--color-text-muted)]"
                  }`}
                >
                  {done ? "✓ Ready" : "Choosing…"}
                </span>
              </div>
            );
          })
        )}
      </div>

      <Button
        variant="primary"
        size="lg"
        className="mt-10"
        disabled={!allActed || resolving}
        onClick={onResolve}
      >
        {resolving
          ? "Resolving night…"
          : allActed
          ? "☀️ Reveal What Happened"
          : "Waiting for all roles…"}
      </Button>
    </div>
  );
}
