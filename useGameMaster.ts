"use client";

import { useCallback } from "react";
import { Room, Player, NightAction, Vote } from "@/types/game";
import {
  updateRoomPhase,
  setRoundResult,
  setWinningTeam,
  advanceRound,
} from "@/lib/firestore/rooms";
import { applyPlayerUpdates } from "@/lib/firestore/players";
import { clearRoundData } from "@/lib/firestore/actions";
import { resolveNight, applyVoteElimination, tallyVotes } from "@/lib/nightResolution";
import { checkWinCondition } from "@/lib/winCondition";

export function useGameMaster(roomCode: string) {
  /** LOBBY -> ROLE_REVEAL is handled by startGame() in rooms.ts (called from lobby screen) */

  const beginFirstNight = useCallback(async () => {
    await updateRoomPhase(roomCode, "NIGHT");
  }, [roomCode]);

  const beginDay = useCallback(async () => {
    await updateRoomPhase(roomCode, "DAY");
  }, [roomCode]);

  const beginVoting = useCallback(async () => {
    await updateRoomPhase(roomCode, "VOTING");
  }, [roomCode]);

  /** Resolves the current night's actions, applies deaths/saves, checks win, advances phase */
  const resolveNightPhase = useCallback(
    async (room: Room, players: Player[], actions: NightAction[]) => {
      const { result, updatedPlayers, pendingHunterRevenge } = resolveNight({
        round: room.round,
        players,
        actions,
      });

      await applyPlayerUpdates(roomCode, updatedPlayers);
      await setRoundResult(roomCode, result, pendingHunterRevenge);

      if (pendingHunterRevenge) {
        // Stay on NIGHT_RESULT until hunter chooses revenge target.
        await updateRoomPhase(roomCode, "NIGHT_RESULT");
        return;
      }

      const winner = checkWinCondition(updatedPlayers);
      if (winner) {
        await setWinningTeam(roomCode, winner);
        return;
      }

      await updateRoomPhase(roomCode, "NIGHT_RESULT");
    },
    [roomCode]
  );

  /** Resolves the current day's votes, applies elimination, checks win, advances phase */
  const resolveVotePhase = useCallback(
    async (room: Room, players: Player[], votes: Vote[]) => {
      const { tally, eliminatedPlayerId } = tallyVotes(votes);
      const { updatedPlayers, pendingHunterRevenge } = applyVoteElimination(
        players,
        eliminatedPlayerId
      );

      await applyPlayerUpdates(roomCode, updatedPlayers);
      await setRoundResult(
        roomCode,
        {
          round: room.round,
          nightDeaths: [],
          nightSaves: [],
          voteResult: { eliminatedPlayerId, tally },
        },
        pendingHunterRevenge
      );

      if (pendingHunterRevenge) {
        await updateRoomPhase(roomCode, "VOTE_RESULT");
        return;
      }

      const winner = checkWinCondition(updatedPlayers);
      if (winner) {
        await setWinningTeam(roomCode, winner);
        return;
      }

      await updateRoomPhase(roomCode, "VOTE_RESULT");
    },
    [roomCode]
  );

  /** Moves from NIGHT_RESULT to a new DAY round (round number is unchanged — Night N is followed by Day N) */
  const advanceToDay = useCallback(
    async (currentRound: number) => {
      await clearRoundData(roomCode, currentRound);
      await updateRoomPhase(roomCode, "DAY");
    },
    [roomCode]
  );

  /** Moves from VOTE_RESULT to a new NIGHT round (round increments) */
  const advanceToNight = useCallback(
    async (currentRound: number) => {
      const nextRound = currentRound + 1;
      await advanceRound(roomCode, nextRound);
      await updateRoomPhase(roomCode, "NIGHT");
    },
    [roomCode]
  );

  return {
    beginFirstNight,
    beginDay,
    beginVoting,
    resolveNightPhase,
    resolveVotePhase,
    advanceToDay,
    advanceToNight,
  };
}
