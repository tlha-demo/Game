"use client";

import { useEffect, useState } from "react";
import {
  getOrCreatePlayerId,
  getLocalSession,
  saveLocalSession,
} from "@/lib/identity";

export function useLocalIdentity() {
  const [playerId, setPlayerId] = useState<string>("");
  const [nickname, setNickname] = useState<string | null>(null);
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const id = getOrCreatePlayerId();
    const session = getLocalSession();
    setPlayerId(id);
    setNickname(session.nickname);
    setRoomCode(session.roomCode);
    setReady(true);
  }, []);

  function persist(newNickname: string, newRoomCode: string) {
    saveLocalSession(newNickname, newRoomCode);
    setNickname(newNickname);
    setRoomCode(newRoomCode);
  }

  return { playerId, nickname, roomCode, ready, persist };
}
