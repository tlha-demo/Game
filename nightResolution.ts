import { NightAction, Player, RoundResult } from "@/types/game";

interface ResolveNightInput {
  round: number;
  players: Player[];
  actions: NightAction[];
}

interface ResolveNightOutput {
  result: RoundResult;
  updatedPlayers: Player[]; // players with status/death info applied (votes not yet applied)
  pendingHunterRevenge: string | null; // hunter playerId who died and must pick revenge target
}

/**
 * Resolves a full night round given all submitted night actions.
 *
 * Resolution order:
 * 1. Werewolves: majority/most-voted target (ties -> first action wins, kept simple & deterministic)
 * 2. Doctor: marks a save
 * 3. Bodyguard: marks a save
 * 4. Witch: may heal the wolf target (consumes heal potion) and/or poison a separate target (consumes poison potion)
 * 5. Final deaths = wolf target (if not saved by doctor/bodyguard/witch-heal) + witch poison target
 */
export function resolveNight({
  round,
  players,
  actions,
}: ResolveNightInput): ResolveNightOutput {
  const byRole = (roleId: NightAction["roleId"]) =>
    actions.filter((a) => a.roleId === roleId && a.round === round);

  // 1. Werewolves: tally votes among wolf actors, pick most common non-null target
  const wolfActions = byRole("WEREWOLF").filter((a) => a.targetPlayerId);
  let wolfTarget: string | null = null;
  if (wolfActions.length > 0) {
    const tally: Record<string, number> = {};
    for (const a of wolfActions) {
      if (!a.targetPlayerId) continue;
      tally[a.targetPlayerId] = (tally[a.targetPlayerId] ?? 0) + 1;
    }
    let best = -1;
    for (const [pid, count] of Object.entries(tally)) {
      if (count > best) {
        best = count;
        wolfTarget = pid;
      }
    }
  }

  // 2 & 3. Doctor / Bodyguard saves
  const doctorAction = byRole("DOCTOR")[0];
  const bodyguardAction = byRole("BODYGUARD")[0];
  const savedByDoctor = doctorAction?.targetPlayerId ?? null;
  const savedByBodyguard = bodyguardAction?.targetPlayerId ?? null;

  // 4. Witch: heal & poison are separate NightAction docs distinguished by a convention:
  // we encode witch heal as roleId WITCH with targetPlayerId = wolfTarget (heal),
  // and witch poison as a *second* action doc — handled via actorPlayerId+'_poison' id suffix.
  const witchActions = byRole("WITCH");
  const witchHealAction = witchActions.find((a) => a.id.endsWith("_heal"));
  const witchPoisonAction = witchActions.find((a) => a.id.endsWith("_poison"));
  const witchHealTarget = witchHealAction?.targetPlayerId ?? null;
  const witchPoisonTarget = witchPoisonAction?.targetPlayerId ?? null;

  const nightSaves: RoundResult["nightSaves"] = [];
  if (savedByDoctor) {
    nightSaves.push({ playerId: savedByDoctor, by: "DOCTOR" });
  }
  if (savedByBodyguard) {
    nightSaves.push({ playerId: savedByBodyguard, by: "BODYGUARD" });
  }
  if (witchHealTarget) {
    nightSaves.push({ playerId: witchHealTarget, by: "WITCH_HEAL" });
  }

  const savedIds = new Set(
    [savedByDoctor, savedByBodyguard, witchHealTarget].filter(
      (x): x is string => !!x
    )
  );

  const nightDeaths: RoundResult["nightDeaths"] = [];

  if (wolfTarget && !savedIds.has(wolfTarget)) {
    nightDeaths.push({ playerId: wolfTarget, cause: "WOLF" });
  }

  if (witchPoisonTarget && witchPoisonTarget !== wolfTarget) {
    nightDeaths.push({ playerId: witchPoisonTarget, cause: "WITCH_POISON" });
  } else if (witchPoisonTarget && witchPoisonTarget === wolfTarget) {
    // poison overlapping with an already-resolved wolf target that was saved:
    // poison still applies independently (it isn't blocked by doctor/bodyguard saves)
    if (!nightDeaths.find((d) => d.playerId === witchPoisonTarget)) {
      nightDeaths.push({ playerId: witchPoisonTarget, cause: "WITCH_POISON" });
    }
  }

  // Apply deaths to player objects
  const updatedPlayers = players.map((p) => ({ ...p }));
  let pendingHunterRevenge: string | null = null;

  for (const death of nightDeaths) {
    const p = updatedPlayers.find((pl) => pl.id === death.playerId);
    if (p && p.status === "ALIVE") {
      p.status = "DEAD";
      p.diedAt = Date.now();
      p.deathCause = death.cause;
      if (p.roleId === "HUNTER") {
        pendingHunterRevenge = p.id;
      }
    }
  }

  const result: RoundResult = {
    round,
    nightDeaths,
    nightSaves,
    voteResult: null,
  };

  return { result, updatedPlayers, pendingHunterRevenge };
}

export function applyVoteElimination(
  players: Player[],
  eliminatedPlayerId: string | null
): { updatedPlayers: Player[]; pendingHunterRevenge: string | null } {
  const updatedPlayers = players.map((p) => ({ ...p }));
  let pendingHunterRevenge: string | null = null;

  if (eliminatedPlayerId) {
    const p = updatedPlayers.find((pl) => pl.id === eliminatedPlayerId);
    if (p && p.status === "ALIVE") {
      p.status = "DEAD";
      p.diedAt = Date.now();
      p.deathCause = "VOTE";
      if (p.roleId === "HUNTER") {
        pendingHunterRevenge = p.id;
      }
    }
  }

  return { updatedPlayers, pendingHunterRevenge };
}

export function applyHunterRevenge(
  players: Player[],
  targetPlayerId: string
): Player[] {
  return players.map((p) => {
    if (p.id === targetPlayerId && p.status === "ALIVE") {
      return {
        ...p,
        status: "DEAD" as const,
        diedAt: Date.now(),
        deathCause: "HUNTER" as const,
      };
    }
    return p;
  });
}

export function tallyVotes(
  votes: { targetPlayerId: string | null }[]
): { tally: Record<string, number>; eliminatedPlayerId: string | null } {
  const tally: Record<string, number> = {};
  for (const v of votes) {
    if (!v.targetPlayerId) continue;
    tally[v.targetPlayerId] = (tally[v.targetPlayerId] ?? 0) + 1;
  }

  let max = 0;
  let topCandidates: string[] = [];
  for (const [pid, count] of Object.entries(tally)) {
    if (count > max) {
      max = count;
      topCandidates = [pid];
    } else if (count === max && count > 0) {
      topCandidates.push(pid);
    }
  }

  // Tie -> no elimination (classic Werewolf rule, keeps it simple & fair)
  const eliminatedPlayerId =
    topCandidates.length === 1 ? topCandidates[0] : null;

  return { tally, eliminatedPlayerId };
}
