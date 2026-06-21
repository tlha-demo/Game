import { Player, WinningTeam } from "@/types/game";

/**
 * Villagers win when all wolves are eliminated.
 * Werewolves win when wolves >= remaining villagers (non-wolf alive players).
 */
export function checkWinCondition(players: Player[]): WinningTeam {
  const alive = players.filter((p) => p.status === "ALIVE");
  const aliveWolves = alive.filter((p) => p.roleId === "WEREWOLF");
  const aliveVillageTeam = alive.filter((p) => p.roleId !== "WEREWOLF");

  if (aliveWolves.length === 0) {
    return "VILLAGE";
  }

  if (aliveWolves.length >= aliveVillageTeam.length) {
    return "WOLF";
  }

  return null;
}
