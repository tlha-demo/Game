import { RoleId } from "@/types/game";

/**
 * Returns the exact role composition for a given player count,
 * following the WolfTalk balancing table.
 *
 * 5       -> 1 Werewolf, 1 Seer, 1 Doctor, 2 Villagers
 * 6       -> 1 Werewolf, 1 Seer, 1 Doctor, 3 Villagers
 * 7-8     -> 2 Werewolves, 1 Seer, 1 Doctor, 1 Hunter, rest Villagers
 * 9-11    -> 2 Werewolves, 1 Seer, 1 Doctor, 1 Hunter, 1 Bodyguard, rest Villagers
 * 12-15   -> 3 Werewolves, 1 Seer, 1 Doctor, 1 Hunter, 1 Bodyguard, 1 Witch, rest Villagers
 */
export function getRoleComposition(playerCount: number): RoleId[] {
  if (playerCount < 5) {
    throw new Error("WolfTalk needs at least 5 players to start.");
  }

  const roles: RoleId[] = [];

  if (playerCount === 5) {
    roles.push("WEREWOLF", "SEER", "DOCTOR", "VILLAGER", "VILLAGER");
  } else if (playerCount === 6) {
    roles.push(
      "WEREWOLF",
      "SEER",
      "DOCTOR",
      "VILLAGER",
      "VILLAGER",
      "VILLAGER"
    );
  } else if (playerCount >= 7 && playerCount <= 8) {
    const fixed: RoleId[] = ["WEREWOLF", "WEREWOLF", "SEER", "DOCTOR", "HUNTER"];
    const villagers = playerCount - fixed.length;
    roles.push(...fixed, ...Array(villagers).fill("VILLAGER"));
  } else if (playerCount >= 9 && playerCount <= 11) {
    const fixed: RoleId[] = [
      "WEREWOLF",
      "WEREWOLF",
      "SEER",
      "DOCTOR",
      "HUNTER",
      "BODYGUARD",
    ];
    const villagers = playerCount - fixed.length;
    roles.push(...fixed, ...Array(villagers).fill("VILLAGER"));
  } else if (playerCount >= 12 && playerCount <= 15) {
    const fixed: RoleId[] = [
      "WEREWOLF",
      "WEREWOLF",
      "WEREWOLF",
      "SEER",
      "DOCTOR",
      "HUNTER",
      "BODYGUARD",
      "WITCH",
    ];
    const villagers = playerCount - fixed.length;
    roles.push(...fixed, ...Array(villagers).fill("VILLAGER"));
  } else {
    throw new Error("WolfTalk supports up to 15 players.");
  }

  return roles as RoleId[];
}

export function getRoleCountsSummary(
  playerCount: number
): Partial<Record<RoleId, number>> {
  const roles = getRoleComposition(playerCount);
  const counts: Partial<Record<RoleId, number>> = {};
  for (const r of roles) {
    counts[r] = (counts[r] ?? 0) + 1;
  }
  return counts;
}

/** Fisher-Yates shuffle, returns a new array */
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Assigns shuffled roles to a shuffled list of player ids */
export function assignRoles(
  playerIds: string[]
): Record<string, RoleId> {
  const roles = shuffle(getRoleComposition(playerIds.length));
  const shuffledPlayers = shuffle(playerIds);
  const assignment: Record<string, RoleId> = {};
  shuffledPlayers.forEach((pid, idx) => {
    assignment[pid] = roles[idx];
  });
  return assignment;
}
