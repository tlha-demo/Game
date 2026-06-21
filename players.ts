import {
  collection,
  doc,
  setDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp,
  query,
  orderBy,
  getDocs,
  writeBatch,
} from "firebase/firestore";
import { getDb } from "@/lib/firebase";
import { Player, RoleId } from "@/types/game";

function playersCol(roomCode: string) {
  return collection(getDb(), "rooms", roomCode, "players");
}

export function playerRef(roomCode: string, playerId: string) {
  return doc(getDb(), "rooms", roomCode, "players", playerId);
}

export async function joinRoom(
  roomCode: string,
  playerId: string,
  nickname: string,
  isHost: boolean
): Promise<void> {
  const player: Omit<Player, "joinedAt" | "lastSeen"> & {
    joinedAt: ReturnType<typeof serverTimestamp>;
    lastSeen: ReturnType<typeof serverTimestamp>;
  } = {
    id: playerId,
    nickname,
    isHost,
    roleId: null,
    status: "ALIVE",
    connected: true,
    joinedAt: serverTimestamp(),
    lastSeen: serverTimestamp(),
  };
  await setDoc(playerRef(roomCode, playerId), player, { merge: true });
}

export async function setPlayerConnected(
  roomCode: string,
  playerId: string,
  connected: boolean
): Promise<void> {
  await updateDoc(playerRef(roomCode, playerId), {
    connected,
    lastSeen: serverTimestamp(),
  });
}

export function subscribePlayers(
  roomCode: string,
  cb: (players: Player[]) => void
): () => void {
  const q = query(playersCol(roomCode), orderBy("joinedAt", "asc"));
  return onSnapshot(q, (snap) => {
    const players = snap.docs.map((d) => d.data() as Player);
    cb(players);
  });
}

export async function getPlayersOnce(roomCode: string): Promise<Player[]> {
  const q = query(playersCol(roomCode), orderBy("joinedAt", "asc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as Player);
}

export async function assignRolesToPlayers(
  roomCode: string,
  assignment: Record<string, RoleId>
): Promise<void> {
  const batch = writeBatch(getDb());
  for (const [playerId, roleId] of Object.entries(assignment)) {
    batch.update(playerRef(roomCode, playerId), {
      roleId,
      status: "ALIVE",
      diedAt: null,
      deathCause: null,
      witchHealUsed: false,
      witchPoisonUsed: false,
    });
  }
  await batch.commit();
}

export async function applyPlayerUpdates(
  roomCode: string,
  players: Player[]
): Promise<void> {
  const batch = writeBatch(getDb());
  for (const p of players) {
    batch.update(playerRef(roomCode, p.id), {
      status: p.status,
      diedAt: p.diedAt ?? null,
      deathCause: p.deathCause ?? null,
      witchHealUsed: p.witchHealUsed ?? false,
      witchPoisonUsed: p.witchPoisonUsed ?? false,
    });
  }
  await batch.commit();
}

export async function markWitchPotionUsed(
  roomCode: string,
  playerId: string,
  potion: "heal" | "poison"
): Promise<void> {
  await updateDoc(playerRef(roomCode, playerId), {
    [potion === "heal" ? "witchHealUsed" : "witchPoisonUsed"]: true,
  });
}

export async function resetPlayersForNewGame(roomCode: string): Promise<void> {
  const players = await getPlayersOnce(roomCode);
  const batch = writeBatch(getDb());
  for (const p of players) {
    if (p.isHost) continue;
    batch.update(playerRef(roomCode, p.id), {
      roleId: null,
      status: "ALIVE",
      diedAt: null,
      deathCause: null,
      witchHealUsed: false,
      witchPoisonUsed: false,
    });
  }
  await batch.commit();
}
