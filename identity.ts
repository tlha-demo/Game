import { customAlphabet } from "nanoid";

// Avoid ambiguous characters (0/O, 1/I) for readability when shown on a TV screen
const ROOM_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const generateRoomCode = customAlphabet(ROOM_CODE_ALPHABET, 5);

export function createRoomCode(): string {
  return generateRoomCode();
}

const PLAYER_ID_KEY = "wolftalk_player_id";
const PLAYER_NICKNAME_KEY = "wolftalk_nickname";
const PLAYER_ROOM_KEY = "wolftalk_room_code";

const generatePlayerId = customAlphabet(
  "abcdefghijklmnopqrstuvwxyz0123456789",
  16
);

/** Returns (and lazily creates) a stable per-device player id, stored in localStorage */
export function getOrCreatePlayerId(): string {
  if (typeof window === "undefined") return "";
  let id = window.localStorage.getItem(PLAYER_ID_KEY);
  if (!id) {
    id = generatePlayerId();
    window.localStorage.setItem(PLAYER_ID_KEY, id);
  }
  return id;
}

export function saveLocalSession(nickname: string, roomCode: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PLAYER_NICKNAME_KEY, nickname);
  window.localStorage.setItem(PLAYER_ROOM_KEY, roomCode);
}

export function getLocalSession(): {
  nickname: string | null;
  roomCode: string | null;
} {
  if (typeof window === "undefined") return { nickname: null, roomCode: null };
  return {
    nickname: window.localStorage.getItem(PLAYER_NICKNAME_KEY),
    roomCode: window.localStorage.getItem(PLAYER_ROOM_KEY),
  };
}

export function clearLocalSession() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(PLAYER_NICKNAME_KEY);
  window.localStorage.removeItem(PLAYER_ROOM_KEY);
}
