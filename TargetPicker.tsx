"use client";

import { motion } from "framer-motion";
import { Player } from "@/types/game";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import { cn } from "@/lib/utils";

interface TargetPickerProps {
  players: Player[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  excludeId?: string; // e.g. exclude self
  disabled?: boolean;
}

export function TargetPicker({
  players,
  selectedId,
  onSelect,
  excludeId,
  disabled,
}: TargetPickerProps) {
  const list = players.filter((p) => p.id !== excludeId && p.status === "ALIVE");

  return (
    <div className="grid grid-cols-2 gap-3 w-full">
      {list.map((p) => {
        const selected = selectedId === p.id;
        return (
          <motion.button
            key={p.id}
            type="button"
            disabled={disabled}
            whileTap={disabled ? undefined : { scale: 0.96 }}
            onClick={() => onSelect(p.id)}
            className={cn(
              "flex items-center gap-3 rounded-xl border px-3 py-3 text-left transition-colors",
              selected
                ? "border-[var(--color-gold)] bg-[var(--color-gold)]/10"
                : "border-[var(--color-border)] bg-[var(--color-card)] hover:bg-[var(--color-card-elevated)]",
              disabled && "opacity-50"
            )}
          >
            <PlayerAvatar player={p} size="sm" highlight={selected} />
            <span className="font-medium text-sm truncate">{p.nickname}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
