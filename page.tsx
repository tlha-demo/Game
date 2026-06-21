"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { MoonPhase } from "@/components/ui/MoonPhase";
import { EmberField } from "@/components/ui/EmberField";
import { Button } from "@/components/ui/Button";

export default function HomePage() {
  return (
    <main className="bg-village relative min-h-dvh flex flex-col items-center justify-center px-6 py-12 overflow-hidden">
      <EmberField count={16} />

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 flex flex-col items-center text-center"
      >
        <MoonPhase round={1} phase="NIGHT" size={104} />

        <h1 className="font-display mt-6 text-5xl sm:text-6xl font-black tracking-wide text-[var(--color-text)]">
          Wolf<span className="text-[var(--color-primary-light)]">Talk</span>
        </h1>
        <p className="mt-3 max-w-sm text-[var(--color-text-muted)] text-base leading-relaxed">
          A village. A secret. A wolf among friends.
          <br />
          Sit together. Talk face to face. Trust no one.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="relative z-10 mt-12 w-full max-w-xs flex flex-col gap-4"
      >
        <Link href="/create" className="block">
          <Button variant="primary" size="xl" fullWidth>
            🏚️ Create Room
          </Button>
        </Link>
        <Link href="/join" className="block">
          <Button variant="outline" size="xl" fullWidth>
            🚪 Join Room
          </Button>
        </Link>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.5 }}
        className="relative z-10 mt-14 text-xs text-[var(--color-text-muted)] tracking-wide"
      >
        Made for English Clubs · 5–15 players · No login needed
      </motion.p>
    </main>
  );
}
