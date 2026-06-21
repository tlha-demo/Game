import { cn } from "@/lib/utils";
import { Player } from "@/types/game";

interface PlayerAvatarProps {
  player: Pick<Player, "nickname" | "status" | "isHost" | "connected">;
  size?: "sm" | "md" | "lg";
  highlight?: boolean; // e.g. selected as vote target
  className?: string;
}

const sizeMap = {
  sm: "w-9 h-9 text-xs",
  md: "w-12 h-12 text-sm",
  lg: "w-16 h-16 text-lg",
};

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

export function PlayerAvatar({
  player,
  size = "md",
  highlight,
  className,
}: PlayerAvatarProps) {
  const isDead = player.status === "DEAD";

  return (
    <div
      className={cn(
        "relative rounded-full flex items-center justify-center font-display font-bold shrink-0 transition-all",
        sizeMap[size],
        isDead
          ? "bg-[var(--color-bg-deep)] text-[var(--color-text-muted)] grayscale opacity-50"
          : "bg-gradient-to-br from-[var(--color-primary)]/30 to-[var(--color-card-elevated)] text-[var(--color-text)]",
        highlight && "ring-2 ring-[var(--color-gold)] ring-offset-2 ring-offset-[var(--color-bg)]",
        className
      )}
    >
      {initials(player.nickname)}
      {isDead && (
        <span className="absolute inset-0 flex items-center justify-center text-base">
          💀
        </span>
      )}
      {player.isHost && !isDead && (
        <span className="absolute -top-1 -right-1 text-[10px]">👑</span>
      )}
      {!player.connected && !isDead && (
        <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[var(--color-text-muted)] border-2 border-[var(--color-bg)]" />
      )}
    </div>
  );
}
