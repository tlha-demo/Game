"use client";

import { useEffect, useState } from "react";
import { Room, Player, NightAction, Vote } from "@/types/game";
import { subscribeRoom } from "@/lib/firestore/rooms";
import { subscribePlayers } from "@/lib/firestore/players";
import { subscribeNightActions, subscribeVotes } from "@/lib/firestore/actions";

export function useRoom(roomCode: string | null) {
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!roomCode) {
      setRoom(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = subscribeRoom(roomCode, (r) => {
      setRoom(r);
      setLoading(false);
    });
    return unsub;
  }, [roomCode]);

  return { room, loading };
}

export function usePlayers(roomCode: string | null) {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!roomCode) {
      setPlayers([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = subscribePlayers(roomCode, (p) => {
      setPlayers(p);
      setLoading(false);
    });
    return unsub;
  }, [roomCode]);

  return { players, loading };
}

export function useNightActions(roomCode: string | null, round: number) {
  const [actions, setActions] = useState<NightAction[]>([]);

  useEffect(() => {
    if (!roomCode || round <= 0) {
      setActions([]);
      return;
    }
    const unsub = subscribeNightActions(roomCode, round, setActions);
    return unsub;
  }, [roomCode, round]);

  return actions;
}

export function useVotes(roomCode: string | null, round: number) {
  const [votes, setVotes] = useState<Vote[]>([]);

  useEffect(() => {
    if (!roomCode || round <= 0) {
      setVotes([]);
      return;
    }
    const unsub = subscribeVotes(roomCode, round, setVotes);
    return unsub;
  }, [roomCode, round]);

  return votes;
}
