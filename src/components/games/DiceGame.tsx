import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useCredits } from "./credits";
import { ActionButton, BetPicker, Stat, fmt, fmtX } from "./ui";

// Roll 0.00–99.99. Win when the roll lands under the target; lower target = bigger payout.
const MIN_TARGET = 2;
const MAX_TARGET = 95;
const ROLL_MS = 500;

const DiceGame = () => {
  const { take, add } = useCredits();
  const [bet, setBet] = useState(10);
  const [target, setTarget] = useState(50);
  const [roll, setRoll] = useState<number | null>(null);
  const [rolling, setRolling] = useState(false);
  const [won, setWon] = useState<boolean | null>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((id) => window.clearInterval(id)), []);

  const multiplier = 99 / target;

  const play = () => {
    if (rolling || !take(bet)) return;
    setRolling(true);
    setWon(null);

    const shuffle = window.setInterval(() => setRoll(Math.random() * 100), 50);
    timers.current.push(shuffle);
    timers.current.push(
      window.setTimeout(() => {
        window.clearInterval(shuffle);
        const final = Math.floor(Math.random() * 10000) / 100;
        const win = final < target;
        setRoll(final);
        setWon(win);
        if (win) add(Math.round(bet * multiplier));
        setRolling(false);
      }, ROLL_MS),
    );
  };

  return (
    <div>
      <div className="mb-3 grid grid-cols-3 gap-2">
        <Stat label="Multiplier" value={fmtX(multiplier)} tone="text-amber-300" />
        <Stat label="Win chance" value={`${target}%`} />
        <Stat label="Payout" value={fmt(Math.round(bet * multiplier))} tone="text-emerald-400" />
      </div>

      {/* Result */}
      <div className="flex h-32 items-center justify-center">
        <motion.p
          key={won === null ? "rolling" : `${roll}`}
          initial={won === null ? false : { scale: 1.4 }}
          animate={{ scale: 1 }}
          className={`font-display text-6xl font-black tabular-nums sm:text-7xl ${
            won === null ? "text-white" : won ? "text-emerald-400 drop-shadow-[0_0_20px_rgba(52,211,153,0.6)]" : "text-red-400"
          }`}
        >
          {roll === null ? "--.--" : roll.toFixed(2)}
        </motion.p>
      </div>

      {/* Track */}
      <div className="relative mx-auto mb-2 max-w-xl rounded-full bg-[#0f212e] p-3">
        <div className="relative h-3 rounded-full" style={{ background: `linear-gradient(90deg, #22c55e ${target}%, #ef4444 ${target}%)` }}>
          {roll !== null && (
            <motion.div
              className="absolute -top-8 -translate-x-1/2"
              animate={{ left: `${roll}%` }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
            >
              <span className="block rounded-md bg-white px-1.5 py-0.5 text-[10px] font-black text-black">{roll.toFixed(1)}</span>
            </motion.div>
          )}
        </div>
        <input
          type="range"
          min={MIN_TARGET}
          max={MAX_TARGET}
          value={target}
          disabled={rolling}
          onChange={(e) => setTarget(Number(e.target.value))}
          aria-label="Roll under target"
          className="absolute inset-x-3 top-1/2 h-3 -translate-y-1/2 cursor-pointer appearance-none bg-transparent accent-white disabled:cursor-not-allowed"
        />
      </div>
      <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wider text-[#b1bad3]">
        Roll under <span className="text-white">{target}</span> to win
      </p>

      <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
        <BetPicker bet={bet} setBet={setBet} disabled={rolling} />
        <ActionButton onClick={play} disabled={rolling}>
          {rolling ? "Rolling..." : "Roll"}
        </ActionButton>
      </div>
    </div>
  );
};

export default DiceGame;
