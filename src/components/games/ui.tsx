import type { ReactNode } from "react";
import { motion } from "framer-motion";

// Shared Stake-style pieces for the demo games.
export const BETS = [10, 20, 50, 100];

export const BetPicker = ({ bet, setBet, disabled }: { bet: number; setBet: (b: number) => void; disabled?: boolean }) => (
  <div className="flex gap-2">
    {BETS.map((b) => (
      <button
        key={b}
        type="button"
        disabled={disabled}
        onClick={() => setBet(b)}
        className={`h-10 w-12 rounded-lg text-sm font-bold transition disabled:opacity-40 sm:w-14 ${
          bet === b ? "bg-[#1475e1] text-white" : "bg-[#0f212e] text-[#b1bad3] hover:bg-[#213743]"
        }`}
      >
        {b}
      </button>
    ))}
  </div>
);

export const Stat = ({ label, value, tone = "text-white" }: { label: string; value: ReactNode; tone?: string }) => (
  <div className="rounded-lg bg-[#0f212e] py-2 text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-[#b1bad3] sm:text-xs">
    {label}
    <p className={`font-display text-base font-black tracking-normal sm:text-lg ${tone}`}>{value}</p>
  </div>
);

export const ActionButton = ({
  children,
  onClick,
  disabled,
  tone = "amber",
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  tone?: "amber" | "green";
}) => (
  <motion.button
    type="button"
    whileTap={{ scale: 0.95 }}
    onClick={onClick}
    disabled={disabled}
    className={`h-12 w-full rounded-xl px-10 font-black uppercase tracking-wide text-black transition hover:brightness-110 disabled:opacity-50 sm:w-auto ${
      tone === "green"
        ? "bg-gradient-to-b from-emerald-300 to-emerald-500 shadow-[0_8px_30px_-8px_rgba(16,185,129,0.8)]"
        : "bg-gradient-to-b from-amber-300 to-amber-500 shadow-[0_8px_30px_-8px_rgba(251,191,36,0.8)]"
    }`}
  >
    {children}
  </motion.button>
);

export const fmt = (n: number) => n.toLocaleString();
export const fmtX = (n: number) => `${n.toFixed(2)}x`;
