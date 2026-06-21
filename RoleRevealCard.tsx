"use client";

import { motion } from "framer-motion";
import { RoleDefinition } from "@/types/game";
import { Button } from "@/components/ui/Button";

interface RoleRevealCardProps {
  role: RoleDefinition;
  onUnderstand: () => void;
}

export function RoleRevealCard({ role, onUnderstand }: RoleRevealCardProps) {
  const isWolf = role.team === "WOLF";

  return (
    <motion.div
      initial={{ rotateY: 90, opacity: 0 }}
      animate={{ rotateY: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      style={{ perspective: 1000 }}
      className={`relative flex flex-col items-center justify-center text-center min-h-dvh w-full px-8 py-12 ${
        isWolf ? "bg-village bg-village-night" : "bg-village"
      }`}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="text-8xl mb-6 drop-shadow-[0_0_30px_rgba(124,58,237,0.4)]"
      >
        {role.emoji}
      </motion.div>

      <motion.h1
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.35 }}
        className={`font-display text-4xl font-black tracking-wide uppercase ${
          isWolf ? "text-[var(--color-danger)]" : "text-[var(--color-primary-light)]"
        }`}
      >
        {role.name}
      </motion.h1>

      <motion.div
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-6 flex flex-col gap-2 max-w-xs"
      >
        {role.description.map((line, i) => (
          <p key={i} className="text-lg text-[var(--color-text)] leading-relaxed">
            {line}
          </p>
        ))}
      </motion.div>

      {isWolf && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="mt-6 text-xs uppercase tracking-widest text-[var(--color-danger)]/80 font-semibold"
        >
          Keep your eyes down. Stay silent.
        </motion.p>
      )}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
      >
        <Button variant={isWolf ? "danger" : "primary"} size="lg" className="mt-12" onClick={onUnderstand}>
          I UNDERSTAND
        </Button>
      </motion.div>
    </motion.div>
  );
}
