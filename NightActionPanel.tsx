"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Player, NightAction, RoleId } from "@/types/game";
import { Button } from "@/components/ui/Button";
import { TargetPicker } from "@/components/player/TargetPicker";
import { ROLES } from "@/lib/roles";
import { submitNightAction } from "@/lib/firestore/actions";
import { markWitchPotionUsed } from "@/lib/firestore/players";

interface NightActionPanelProps {
  roomCode: string;
  round: number;
  self: Player;
  players: Player[];
  myActions: NightAction[];
}

export function NightActionPanel(props: NightActionPanelProps) {
  const roleId = props.self.roleId as RoleId;

  if (roleId === "WITCH") {
    return <WitchPanel {...props} />;
  }

  return <StandardRolePanel {...props} />;
}

function StandardRolePanel({
  roomCode,
  round,
  self,
  players,
  myActions,
}: NightActionPanelProps) {
  const roleId = self.roleId as RoleId;
  const role = ROLES[roleId];

  const existing = myActions.find(
    (a) => a.actorPlayerId === self.id && a.roleId === roleId
  );
  const [selected, setSelected] = useState<string | null>(
    existing?.targetPlayerId ?? null
  );
  const [submitted, setSubmitted] = useState(Boolean(existing));
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (existing) {
      setSelected(existing.targetPlayerId);
      setSubmitted(true);
    }
  }, [existing]);

  async function handleConfirm() {
    if (!selected) return;
    setSubmitting(true);
    try {
      await submitNightAction(roomCode, round, roleId, self.id, selected);
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  }

  // Seer sees the result of their check immediately once submitted
  const seerResult =
    roleId === "SEER" && submitted && selected
      ? players.find((p) => p.id === selected)?.roleId === "WEREWOLF"
      : null;

  return (
    <div className="flex flex-col items-center text-center px-6 py-10 min-h-dvh bg-village bg-village-night">
      <span className="text-5xl mb-3">{role.emoji}</span>
      <h1 className="font-display text-2xl font-bold">{role.name}</h1>
      <p className="text-[var(--color-text-muted)] mt-2 mb-8 max-w-xs">
        {role.nightActionLabel}
      </p>

      {submitted ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-xs"
        >
          {roleId === "SEER" ? (
            <div
              className={`rounded-2xl border p-6 ${
                seerResult
                  ? "border-[var(--color-danger)]/40 bg-[var(--color-danger)]/10"
                  : "border-[var(--color-success)]/40 bg-[var(--color-success)]/10"
              }`}
            >
              <p className="text-3xl mb-2">{seerResult ? "🐺" : "🧑‍🌾"}</p>
              <p className="font-display font-bold text-lg">
                {players.find((p) => p.id === selected)?.nickname}
              </p>
              <p className="text-sm mt-1 text-[var(--color-text-muted)]">
                {seerResult ? "is a WOLF" : "is NOT a wolf"}
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
              <p className="text-2xl mb-2">✓</p>
              <p className="text-sm text-[var(--color-text-muted)]">
                Your choice is locked in.
              </p>
              <p className="font-display font-bold mt-1">
                {players.find((p) => p.id === selected)?.nickname}
              </p>
            </div>
          )}
          <p className="mt-6 text-xs text-[var(--color-text-muted)]">
            Wait quietly. The host will continue when everyone is ready.
          </p>
        </motion.div>
      ) : (
        <>
          <TargetPicker
            players={players}
            selectedId={selected}
            onSelect={setSelected}
            disabled={submitting}
          />
          <Button
            variant="primary"
            size="lg"
            className="mt-8"
            disabled={!selected || submitting}
            onClick={handleConfirm}
          >
            {submitting ? "Confirming…" : "Confirm"}
          </Button>
        </>
      )}
    </div>
  );
}

// ---------------- Witch (heal + poison, two independent one-time potions) ----------------

function WitchPanel({
  roomCode,
  round,
  self,
  players,
  myActions,
}: NightActionPanelProps) {
  const healAction = myActions.find((a) => a.id.endsWith("_heal"));
  const poisonAction = myActions.find((a) => a.id.endsWith("_poison"));

  const healAlreadyUsed = self.witchHealUsed || Boolean(healAction);
  const poisonAlreadyUsed = self.witchPoisonUsed || Boolean(poisonAction);

  const [step, setStep] = useState<"choose" | "heal" | "poison" | "done">(
    "choose"
  );
  const [healTarget, setHealTarget] = useState<string | null>(
    healAction?.targetPlayerId ?? null
  );
  const [poisonTarget, setPoisonTarget] = useState<string | null>(
    poisonAction?.targetPlayerId ?? null
  );
  const [submitting, setSubmitting] = useState(false);
  const [finished, setFinished] = useState(false);

  const alreadyDoneThisRound = Boolean(healAction) || Boolean(poisonAction);

  async function finalize() {
    setSubmitting(true);
    try {
      if (!healAction) {
        // Always write a marker so the host knows the witch has finished her turn,
        // even if she used no potion.
        await submitNightAction(
          roomCode,
          round,
          "WITCH",
          self.id,
          null,
          "heal"
        );
      }
      setFinished(true);
    } finally {
      setSubmitting(false);
    }
  }

  async function confirmHeal(targetId: string) {
    setSubmitting(true);
    try {
      await submitNightAction(roomCode, round, "WITCH", self.id, targetId, "heal");
      await markWitchPotionUsed(roomCode, self.id, "heal");
      setHealTarget(targetId);
      setStep("done");
      setFinished(true);
    } finally {
      setSubmitting(false);
    }
  }

  async function confirmPoison(targetId: string) {
    setSubmitting(true);
    try {
      await submitNightAction(
        roomCode,
        round,
        "WITCH",
        self.id,
        targetId,
        "poison"
      );
      await markWitchPotionUsed(roomCode, self.id, "poison");
      setPoisonTarget(targetId);
      setStep("done");
      setFinished(true);
    } finally {
      setSubmitting(false);
    }
  }

  if (finished || alreadyDoneThisRound) {
    return (
      <div className="flex flex-col items-center text-center px-6 py-10 min-h-dvh bg-village bg-village-night">
        <span className="text-5xl mb-3">🧪</span>
        <h1 className="font-display text-2xl font-bold">Witch</h1>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-8 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 max-w-xs"
        >
          <p className="text-2xl mb-2">✓</p>
          <p className="text-sm text-[var(--color-text-muted)]">
            Your turn is done for tonight.
          </p>
        </motion.div>
        <p className="mt-6 text-xs text-[var(--color-text-muted)]">
          Wait quietly. The host will continue when everyone is ready.
        </p>
      </div>
    );
  }

  if (step === "heal") {
    return (
      <div className="flex flex-col items-center text-center px-6 py-10 min-h-dvh bg-village bg-village-night">
        <span className="text-5xl mb-3">💚</span>
        <h1 className="font-display text-2xl font-bold">Heal Potion</h1>
        <p className="text-[var(--color-text-muted)] mt-2 mb-8 max-w-xs">
          Choose one player to save tonight. You can only use this once.
        </p>
        <TargetPicker
          players={players}
          selectedId={healTarget}
          onSelect={setHealTarget}
          disabled={submitting}
        />
        <div className="flex gap-3 mt-8">
          <Button variant="ghost" onClick={() => setStep("choose")} disabled={submitting}>
            Back
          </Button>
          <Button
            variant="primary"
            disabled={!healTarget || submitting}
            onClick={() => healTarget && confirmHeal(healTarget)}
          >
            {submitting ? "Confirming…" : "Confirm Heal"}
          </Button>
        </div>
      </div>
    );
  }

  if (step === "poison") {
    return (
      <div className="flex flex-col items-center text-center px-6 py-10 min-h-dvh bg-village bg-village-night">
        <span className="text-5xl mb-3">☠️</span>
        <h1 className="font-display text-2xl font-bold">Poison Potion</h1>
        <p className="text-[var(--color-text-muted)] mt-2 mb-8 max-w-xs">
          Choose one player to kill tonight. You can only use this once.
        </p>
        <TargetPicker
          players={players}
          selectedId={poisonTarget}
          onSelect={setPoisonTarget}
          excludeId={self.id}
          disabled={submitting}
        />
        <div className="flex gap-3 mt-8">
          <Button variant="ghost" onClick={() => setStep("choose")} disabled={submitting}>
            Back
          </Button>
          <Button
            variant="danger"
            disabled={!poisonTarget || submitting}
            onClick={() => poisonTarget && confirmPoison(poisonTarget)}
          >
            {submitting ? "Confirming…" : "Confirm Poison"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center text-center px-6 py-10 min-h-dvh bg-village bg-village-night">
      <span className="text-5xl mb-3">🧪</span>
      <h1 className="font-display text-2xl font-bold">Witch</h1>
      <p className="text-[var(--color-text-muted)] mt-2 mb-8 max-w-xs">
        Use a potion, or do nothing tonight.
      </p>

      <div className="flex flex-col gap-3 w-full max-w-xs">
        <Button
          variant="primary"
          disabled={healAlreadyUsed}
          onClick={() => setStep("heal")}
        >
          💚 Heal Potion {healAlreadyUsed ? "(used)" : ""}
        </Button>
        <Button
          variant="danger"
          disabled={poisonAlreadyUsed}
          onClick={() => setStep("poison")}
        >
          ☠️ Poison Potion {poisonAlreadyUsed ? "(used)" : ""}
        </Button>
        <Button variant="ghost" disabled={submitting} onClick={finalize}>
          {submitting ? "…" : "Do Nothing Tonight"}
        </Button>
      </div>
    </div>
  );
}
