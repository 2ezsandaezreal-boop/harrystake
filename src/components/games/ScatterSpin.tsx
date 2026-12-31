import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Crown, Flame, Gem, Star, Zap, type LucideIcon } from "lucide-react";
import { useCredits } from "./credits";
import { ActionButton, BetPicker, Stat, fmt } from "./ui";

// Free demo slot: play credits only, nothing is real money.
// Regular symbols pay when 6+ land anywhere; 3+ scatters start free spins with a x2 multiplier.

type SymbolId = "gem" | "star" | "flame" | "zap" | "crown" | "scatter";

const SYMBOLS: Record<SymbolId, { icon: LucideIcon | null; color: string; weight: number; pay: number }> = {
  star: { icon: Star, color: "text-amber-300", weight: 22, pay: 0.65 },
  flame: { icon: Flame, color: "text-orange-400", weight: 22, pay: 0.65 },
  zap: { icon: Zap, color: "text-violet-300", weight: 19, pay: 0.9 },
  gem: { icon: Gem, color: "text-sky-300", weight: 18, pay: 1.1 },
  crown: { icon: Crown, color: "text-yellow-300", weight: 13, pay: 2.2 },
  scatter: { icon: null, color: "", weight: 4.5, pay: 0 },
};

const IDS = Object.keys(SYMBOLS) as SymbolId[];
const TOTAL_WEIGHT = IDS.reduce((sum, id) => sum + SYMBOLS[id].weight, 0);

const COLS = 5;
const ROWS = 3;
const FREE_SPINS = 10;
const RETRIGGER_SPINS = 5;
const BONUS_MULTIPLIER = 2;
const SPIN_MS = 600;
const REEL_STAGGER_MS = 250;

const pick = (): SymbolId => {
  let roll = Math.random() * TOTAL_WEIGHT;
  for (const id of IDS) {
    roll -= SYMBOLS[id].weight;
    if (roll < 0) return id;
  }
  return "star";
};

// grid[col][row]
const randomGrid = () => Array.from({ length: COLS }, () => Array.from({ length: ROWS }, pick));

const Cell = ({ id, win, blur }: { id: SymbolId; win?: boolean; blur?: boolean }) => {
  const sym = SYMBOLS[id];
  return (
    <motion.div
      animate={win ? { scale: [1, 1.12, 1] } : { scale: 1 }}
      transition={win ? { duration: 0.6, repeat: Infinity } : { duration: 0.2 }}
      className={`flex aspect-square items-center justify-center rounded-xl border bg-[#0f212e] ${
        win ? "border-amber-300 shadow-[0_0_18px_rgba(251,191,36,0.6)]" : "border-[#2f4553]"
      } ${blur ? "blur-[1.5px]" : ""}`}
    >
      {sym.icon ? (
        <sym.icon className={`h-1/2 w-1/2 ${sym.color} drop-shadow-[0_0_8px_currentColor]`} />
      ) : (
        <div className="relative flex h-[78%] w-[78%] items-center justify-center">
          <img src="/ghoul-logo.png" alt="Scatter" className="h-full w-full rounded-full object-cover ring-2 ring-amber-300/80" />
          <span className="absolute -bottom-1 rounded bg-amber-400 px-1 text-[7px] font-black uppercase tracking-wider text-black sm:text-[9px]">
            Scatter
          </span>
        </div>
      )}
    </motion.div>
  );
};

const ScatterSpin = () => {
  const { take, add } = useCredits();
  const [grid, setGrid] = useState(randomGrid);
  const [blurGrid, setBlurGrid] = useState(randomGrid);
  const [spinning, setSpinning] = useState<boolean[]>(() => Array(COLS).fill(false));
  const [busy, setBusy] = useState(false);
  const [bet, setBet] = useState(10);
  const [freeSpins, setFreeSpins] = useState(0);
  const [inBonus, setInBonus] = useState(false);
  const [bonusWin, setBonusWin] = useState(0);
  const [lastWin, setLastWin] = useState(0);
  const [winCells, setWinCells] = useState<Set<string>>(new Set());
  const [splash, setSplash] = useState<string | null>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  // Spinning reels show a fast-changing blurred strip until they stop.
  const anySpinning = spinning.some(Boolean);
  useEffect(() => {
    if (!anySpinning) return;
    const id = window.setInterval(() => setBlurGrid(randomGrid()), 70);
    return () => window.clearInterval(id);
  }, [anySpinning]);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const showSplash = (text: string) => {
    setSplash(text);
    later(() => setSplash(null), 1600);
  };

  const settle = (final: SymbolId[][], isFree: boolean, remaining: number) => {
    const cells = final.flatMap((reel, c) => reel.map((id, r) => ({ id, key: `${c}-${r}` })));
    const counts = new Map<SymbolId, number>();
    cells.forEach(({ id }) => counts.set(id, (counts.get(id) ?? 0) + 1));

    const wins = new Set<string>();
    let win = 0;
    counts.forEach((count, id) => {
      if (id === "scatter" || count < 6) return;
      win += bet * SYMBOLS[id].pay * (count - 4);
      cells.filter((cell) => cell.id === id).forEach((cell) => wins.add(cell.key));
    });
    win = Math.round(win * (isFree ? BONUS_MULTIPLIER : 1));

    const scatters = counts.get("scatter") ?? 0;
    if (scatters >= 3) cells.filter((cell) => cell.id === "scatter").forEach((cell) => wins.add(cell.key));

    setWinCells(wins);
    setLastWin(win);
    add(win);
    if (isFree) setBonusWin((b) => b + win);

    if (scatters >= 3) {
      if (isFree) {
        setFreeSpins((f) => f + RETRIGGER_SPINS);
        showSplash(`+${RETRIGGER_SPINS} Free Spins`);
      } else {
        setFreeSpins(FREE_SPINS);
        setBonusWin(0);
        setInBonus(true);
        showSplash(`${FREE_SPINS} Free Spins`);
      }
    } else if (isFree && remaining === 0) {
      setInBonus(false);
      showSplash(`Bonus Win ${(bonusWin + win).toLocaleString()}`);
    }

    setBusy(false);
  };

  const spin = () => {
    if (busy) return;
    const isFree = inBonus && freeSpins > 0;
    if (!isFree && !take(bet)) return;

    const remaining = isFree ? freeSpins - 1 : freeSpins;
    if (isFree) setFreeSpins(remaining);

    setBusy(true);
    setWinCells(new Set());
    setLastWin(0);
    setSpinning(Array(COLS).fill(true));

    const final = randomGrid();
    for (let col = 0; col < COLS; col++) {
      later(() => {
        setGrid((g) => g.map((reel, i) => (i === col ? final[col] : reel)));
        setSpinning((s) => s.map((v, i) => (i === col ? false : v)));
      }, SPIN_MS + col * REEL_STAGGER_MS);
    }
    later(() => settle(final, isFree, remaining), SPIN_MS + COLS * REEL_STAGGER_MS);
  };

  // Free spins play themselves.
  useEffect(() => {
    if (!inBonus || freeSpins <= 0 || busy || splash) return;
    const id = window.setTimeout(spin, 800);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inBonus, freeSpins, busy, splash]);

  return (
    <div
      className={`-m-3 rounded-3xl p-3 transition-colors sm:-m-5 sm:p-5 ${
        inBonus ? "bg-gradient-to-b from-amber-950/40 to-transparent shadow-[inset_0_0_40px_rgba(251,191,36,0.2)]" : ""
      }`}
    >
      <div className="mb-3 grid grid-cols-2 gap-2">
        <Stat label={inBonus ? "Free Spins" : "Bet"} value={inBonus ? freeSpins : bet} tone={inBonus ? "text-amber-300" : "text-white"} />
        <Stat label={inBonus ? "Bonus Win" : "Win"} value={fmt(inBonus ? bonusWin : lastWin)} tone="text-emerald-400" />
      </div>

      {/* Reels */}
      <div className="relative grid grid-cols-5 gap-1.5 sm:gap-2.5">
        {grid.map((reel, col) => (
          <div key={col} className="grid gap-1.5 sm:gap-2.5">
            {(spinning[col] ? blurGrid[col] : reel).map((id, row) => (
              <Cell key={row} id={id} blur={spinning[col]} win={!spinning[col] && winCells.has(`${col}-${row}`)} />
            ))}
          </div>
        ))}

        <AnimatePresence>
          {splash && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.2 }}
              transition={{ type: "spring", stiffness: 260, damping: 16 }}
              className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-black/60 backdrop-blur-sm"
            >
              <p className="bg-gradient-to-b from-amber-100 via-amber-300 to-amber-600 bg-clip-text px-4 text-center text-4xl font-black uppercase italic text-transparent sm:text-6xl">
                {splash}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p className="mt-3 text-center text-xs text-[#b1bad3]">
        6+ of a symbol anywhere wins. 3+ scatters = {FREE_SPINS} free spins at x{BONUS_MULTIPLIER}.
      </p>

      {/* Controls */}
      <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
        <BetPicker bet={bet} setBet={setBet} disabled={busy || inBonus} />
        <ActionButton onClick={spin} disabled={busy || inBonus}>
          {inBonus ? "Free spinning..." : busy ? "Spinning..." : "Spin"}
        </ActionButton>
      </div>
    </div>
  );
};

export default ScatterSpin;
