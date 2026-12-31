import { useState } from "react";
import { motion } from "framer-motion";
import { Bomb, Coins, Dices, RefreshCw, Rocket, Sparkles, type LucideIcon } from "lucide-react";
import { fadeUp } from "@/components/ScrollEffects";
import { LINKS } from "@/lib/brand";
import { CreditsProvider, START_CREDITS, useCredits } from "@/components/games/credits";
import { fmt } from "@/components/games/ui";
import ScatterSpin from "@/components/games/ScatterSpin";
import MinesGame from "@/components/games/MinesGame";
import DiceGame from "@/components/games/DiceGame";
import CrashGame from "@/components/games/CrashGame";

const GAMES: { id: string; label: string; icon: LucideIcon; Component: () => JSX.Element }[] = [
  { id: "scatter", label: "Scatter Spin", icon: Sparkles, Component: ScatterSpin },
  { id: "mines", label: "Mines", icon: Bomb, Component: MinesGame },
  { id: "dice", label: "Dice", icon: Dices, Component: DiceGame },
  { id: "crash", label: "Crash", icon: Rocket, Component: CrashGame },
];

const CreditsBar = () => {
  const { credits, refill } = useCredits();
  return (
    <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl bg-[#0f212e] px-4 py-3">
      <span className="flex items-center gap-2">
        <Coins className="h-5 w-5 text-amber-300" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#b1bad3]">Play credits</span>
        <span className="font-display text-lg font-black tabular-nums">{fmt(credits)}</span>
      </span>
      {credits < START_CREDITS && (
        <button
          type="button"
          onClick={refill}
          className="flex items-center gap-1.5 rounded-lg bg-[#2f4553] px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-[#b1bad3] transition hover:bg-[#1475e1] hover:text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refill
        </button>
      )}
    </div>
  );
};

const GameZone = () => {
  const [active, setActive] = useState(GAMES[0].id);

  return (
    <section id="games" className="relative overflow-hidden px-4 py-16 text-white sm:px-8 lg:px-12">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(251,191,36,0.1),transparent_45%)]" />

      <div className="relative mx-auto max-w-3xl">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.5 }}
          className="mb-8 text-center"
        >
          <h2 className="text-4xl font-black uppercase italic leading-[0.95] tracking-tight sm:text-6xl">
            <span className="block">Game</span>
            <span className="block bg-gradient-to-b from-amber-200 via-amber-400 to-amber-600 bg-clip-text text-transparent">
              Zone
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-md text-sm text-[#b1bad3]">Four free demo games, one credit balance. Just for fun.</p>
        </motion.div>

        <CreditsProvider>
          {/* Tabs */}
          <div role="tablist" className="mb-4 grid grid-cols-4 gap-1.5 rounded-2xl bg-[#0f212e] p-1.5">
            {GAMES.map((game) => (
              <button
                key={game.id}
                type="button"
                role="tab"
                aria-selected={active === game.id}
                onClick={() => setActive(game.id)}
                className={`relative flex flex-col items-center gap-1 rounded-xl px-1 py-2.5 text-[11px] font-bold transition sm:flex-row sm:justify-center sm:gap-2 sm:text-sm ${
                  active === game.id ? "text-white" : "text-[#b1bad3] hover:text-white"
                }`}
              >
                {active === game.id && (
                  <motion.span layoutId="game-tab" className="absolute inset-0 rounded-xl bg-[#2f4553]" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
                )}
                <game.icon className="relative h-4 w-4" />
                <span className="relative">{game.label}</span>
              </button>
            ))}
          </div>

          <div className="rounded-3xl border border-[#2f4553] bg-[#1a2c38] p-3 sm:p-5">
            <CreditsBar />
            {/* All games stay mounted so a round in progress isn't lost when switching tabs. */}
            {GAMES.map(({ id, Component }) => (
              <div key={id} role="tabpanel" hidden={active !== id}>
                <Component />
              </div>
            ))}
          </div>
        </CreditsProvider>

        <p className="mt-5 text-center text-xs text-[#b1bad3]">
          Free demo with play credits — no real money, no prizes. 18+.{" "}
          <a href={LINKS.stakeAc} target="_blank" rel="noopener noreferrer" className="font-semibold text-sky-300 hover:text-white">
            Play the real games on Stake →
          </a>
        </p>
      </div>
    </section>
  );
};

export default GameZone;
