import {
  collection,
  doc,
  setDoc,
  onSnapshot,
  serverTimestamp,
  query,
  where,
  getDocs,
  writeBatch,
} from "firebase/firestore";
import { getDb } from "@/lib/firebase";
import { NightAction, Vote, RoleId } from "@/types/game";

// ---------- Night Actions ----------

function nightActionsCol(roomCode: string) {
  return collection(getDb(), "rooms", roomCode, "nightActions");
}

export async function submitNightAction(
  roomCode: string,
  round: number,
  roleId: RoleId,
  actorPlayerId: string,
  targetPlayerId: string | null,
  idSuffix?: "heal" | "poison"
): Promise<void> {
  const id = idSuffix
    ? `${round}_${roleId}_${actorPlayerId}_${idSuffix}`
    : `${round}_${roleId}_${actorPlayerId}`;
  const action: Omit<NightAction, "createdAt"> & {
    createdAt: ReturnType<typeof serverTimestamp>;
  } = {
    id,
    round,
    roleId,
    actorPlayerId,
    targetPlayerId,
    createdAt: serverTimestamp(),
  };
  await setDoc(doc(nightActionsCol(roomCode), id), action);
}

export function subscribeNightActions(
  roomCode: string,
  round: number,
  cb: (actions: NightAction[]) => void
): () => void {
  const q = query(nightActionsCol(roomCode), where("round", "==", round));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map((d) => d.data() as NightAction));
  });
}

export async function getNightActionsOnce(
  roomCode: string,
  round: number
): Promise<NightAction[]> {
  const q = query(nightActionsCol(roomCode), where("round", "==", round));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as NightAction);
}

// ---------- Votes ----------

function votesCol(roomCode: string) {
  return collection(getDb(), "rooms", roomCode, "votes");
}

export async function submitVote(
  roomCode: string,
  round: number,
  voterPlayerId: string,
  targetPlayerId: string | null
): Promise<void> {
  const id = `${round}_${voterPlayerId}`;
  const vote: Omit<Vote, "createdAt"> & {
    createdAt: ReturnType<typeof serverTimestamp>;
  } = {
    id,
    round,
    voterPlayerId,
    targetPlayerId,
    createdAt: serverTimestamp(),
  };
  await setDoc(doc(votesCol(roomCode), id), vote);
}

export function subscribeVotes(
  roomCode: string,
  round: number,
  cb: (votes: Vote[]) => void
): () => void {
  const q = query(votesCol(roomCode), where("round", "==", round));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map((d) => d.data() as Vote));
  });
}

export async function getVotesOnce(
  roomCode: string,
  round: number
): Promise<Vote[]> {
  const q = query(votesCol(roomCode), where("round", "==", round));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as Vote);
}

// ---------- Cleanup helpers ----------

export async function clearRoundData(
  roomCode: string,
  round: number
): Promise<void> {
  const [actions, votes] = await Promise.all([
    getNightActionsOnce(roomCode, round),
    getVotesOnce(roomCode, round),
  ]);
  const batch = writeBatch(getDb());
  for (const a of actions) {
    batch.delete(doc(nightActionsCol(roomCode), a.id));
  }
  for (const v of votes) {
    batch.delete(doc(votesCol(roomCode), v.id));
  }
  await batch.commit();
}
