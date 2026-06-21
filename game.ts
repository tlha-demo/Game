// ============================================================
// WolfTalk — Core Game Types
// ============================================================

export type RoleId =
  | "WEREWOLF"
  | "VILLAGER"
  | "SEER"
  | "DOCTOR"
  | "HUNTER"
  | "BODYGUARD"
  | "WITCH";

export type Team = "VILLAGE" | "WOLF";

export interface RoleDefinition {
  id: RoleId;
  name: string;
  team: Team;
  emoji: string;
  shortDescription: string; // one-liner for lobby/spectator lists
  description: string[]; // multi-line A2-English description for role card
  hasNightAction: boolean;
  nightActionLabel?: string; // e.g. "Choose one player to kill"
  nightOrder?: number; // lower = acts first
}

export type GamePhase =
  | "LOBBY"
  | "ROLE_REVEAL"
  | "DAY"
  | "NIGHT"
  | "VOTING"
  | "VOTE_RESULT"
  | "NIGHT_RESULT"
  | "GAME_OVER";

export type PlayerStatus = "ALIVE" | "DEAD";

export interface Player {
  id: string; // doc id == device-generated player id, stored in localStorage
  nickname: string;
  isHost: boolean;
  roleId: RoleId | null;
  status: PlayerStatus;
  joinedAt: number;
  // Witch potion tracking
  witchHealUsed?: boolean;
  witchPoisonUsed?: boolean;
  // Hunter revenge pending
  diedAt?: number;
  deathCause?: "WOLF" | "VOTE" | "HUNTER" | "WITCH_POISON" | null;
  connected: boolean;
  lastSeen: number;
}

export interface NightAction {
  id: string; // `${round}_${roleId}_${actorPlayerId}`
  round: number;
  roleId: RoleId;
  actorPlayerId: string;
  targetPlayerId: string | null;
  createdAt: number;
}

export interface Vote {
  id: string; // playerId of voter (one vote doc per voter per round)
  round: number;
  voterPlayerId: string;
  targetPlayerId: string | null; // null = skip vote
  createdAt: number;
}

export interface RoundResult {
  round: number;
  nightDeaths: { playerId: string; cause: "WOLF" | "WITCH_POISON" }[];
  nightSaves: { playerId: string; by: "DOCTOR" | "BODYGUARD" | "WITCH_HEAL" }[];
  voteResult: {
    eliminatedPlayerId: string | null;
    tally: Record<string, number>;
  } | null;
}

export type WinningTeam = "VILLAGE" | "WOLF" | null;

export interface RoomSettings {
  dayDurationSec: number; // discussion timer length
  votingDurationSec: number;
}

export interface Room {
  code: string; // 5-char room code, also doc id
  hostId: string;
  phase: GamePhase;
  round: number; // night/day round counter, starts at 1
  createdAt: number;
  updatedAt: number;
  settings: RoomSettings;
  winningTeam: WinningTeam;
  roleCounts?: Partial<Record<RoleId, number>>;
  // Cached results of latest resolved round, used to drive reveal screens
  latestResult?: RoundResult | null;
  pendingHunterRevenge?: string | null; // playerId of hunter who must pick a revenge target
}
