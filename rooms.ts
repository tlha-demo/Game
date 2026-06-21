import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { getDb } from "@/lib/firebase";
import { Room, GamePhase, RoundResult, WinningTeam, RoleId } from "@/types/game";

const ROOMS = "rooms";

export function roomRef(code: string) {
  return doc(getDb(), ROOMS, code);
}

export async function createRoom(code: string, hostId: string): Promise<void> {
  const room: Omit<Room, "createdAt" | "updatedAt"> & {
    createdAt: ReturnType<typeof serverTimestamp>;
    updatedAt: ReturnType<typeof serverTimestamp>;
  } = {
    code,
    hostId,
    phase: "LOBBY",
    round: 0,
    settings: {
      dayDurationSec: 300,
      votingDurationSec: 60,
    },
    winningTeam: null,
    latestResult: null,
    pendingHunterRevenge: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  await setDoc(roomRef(code), room);
}

export async function getRoom(code: string): Promise<Room | null> {
  const snap = await getDoc(roomRef(code));
  if (!snap.exists()) return null;
  return snap.data() as Room;
}

export function subscribeRoom(
  code: string,
  cb: (room: Room | null) => void
): () => void {
  return onSnapshot(roomRef(code), (snap) => {
    if (!snap.exists()) {
      cb(null);
      return;
    }
    cb(snap.data() as Room);
  });
}

export async function updateRoomPhase(
  code: string,
  phase: GamePhase
): Promise<void> {
  await updateDoc(roomRef(code), {
    phase,
    updatedAt: serverTimestamp(),
  });
}

export async function updateRoom(
  code: string,
  data: Partial<Room>
): Promise<void> {
  await updateDoc(roomRef(code), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function startGame(
  code: string,
  roleCounts: Partial<Record<RoleId, number>>
): Promise<void> {
  await updateDoc(roomRef(code), {
    phase: "ROLE_REVEAL",
    round: 1,
    roleCounts,
    updatedAt: serverTimestamp(),
  });
}

export async function setRoundResult(
  code: string,
  result: RoundResult | null,
  pendingHunterRevenge: string | null
): Promise<void> {
  await updateDoc(roomRef(code), {
    latestResult: result,
    pendingHunterRevenge,
    updatedAt: serverTimestamp(),
  });
}

export async function setWinningTeam(
  code: string,
  team: WinningTeam
): Promise<void> {
  await updateDoc(roomRef(code), {
    phase: "GAME_OVER",
    winningTeam: team,
    updatedAt: serverTimestamp(),
  });
}

export async function advanceRound(code: string, newRound: number): Promise<void> {
  await updateDoc(roomRef(code), {
    round: newRound,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteRoomSoft(code: string): Promise<void> {
  // We don't hard-delete (keeps history); mark ended instead.
  await updateDoc(roomRef(code), {
    phase: "GAME_OVER",
    updatedAt: serverTimestamp(),
  });
}
