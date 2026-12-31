import { useState } from "react";
import { motion } from "framer-motion";
import { Bomb, Gem } from "lucide-react";
import { useCredits } from "./credits";
import { ActionButton, BetPicker, Stat, fmt, fmtX } from "./ui";

// 5x5 board. Each safe tile raises the multiplier; hit a mine and the bet is lost.
const TILES = 25;
const MINE_OPTIONS = [3, 5, 10];
const EDGE = 0.97;

const multiplierFor = (safe: number, mines: number) => {
  if (safe === 0) return 1;
  let m = 1;
  for (let i = 0; i < safe; i++) m *= (TILES - i) / (TILES - mines - i);
  return m * EDGE;
};

type Status = "idle" | "playing" | "lost" | "cashed";

const MinesGame = () => {
  const { take, add } = useCredits();
  const [bet, setBet] = useState(10);
  const [mines, setMines] = useState(3);
  const [board, setBoard] = useState<boolean[]>(() => Array(TILES).fill(false));
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [status, setStatus] = useState<Status>("idle");

  const safe = [...revealed].filter((i) => !board[i]).length;
  const current = multiplierFor(safe, mines);
  const next = multiplierFor(safe + 1, mines);
  const playing = status === "playing";

  const start = () => {
    if (!take(bet)) return;
    const layout = Array(TILES).fill(false);
    let placed = 0;
    while (placed < mines) {
      const i = Math.floor(Math.random() * TILES);
      if (!layout[i]) {
        layout[i] = true;
        placed++;
      }
    }
    setBoard(layout);
    setRevealed(new Set());
    setStatus("playing");
  };

  const cashOut = (safeCount = safe) => {
    add(Math.round(bet * multiplierFor(safeCount, mines)));
    setStatus("cashed");
    setRevealed(new Set(Array.from({ length: TILES }, (_, i) => i)));
  };

  const reveal = (i: number) => {
    if (!playing || revealed.has(i)) return;
    if (board[i]) {
      setStatus("lost");
      setRevealed(new Set(Array.from({ length: TILES }, (_, j) => j)));
      return;
    }
    const nextRevealed = new Set(revealed).add(i);
    setRevealed(nextRevealed);
    if (safe + 1 === TILES - mines) cashOut(safe + 1);
  };

  return (
    <div>
      <div className="mb-3 grid grid-cols-3 gap-2">
        <Stat label="Multiplier" value={fmtX(current)} tone="text-amber-300" />
        <Stat label="Next tile" value={fmtX(next)} />
        <Stat
          label={status === "lost" ? "Lost" : "Payout"}
          value={status === "lost" ? fmt(bet) : fmt(Math.round(bet * current))}
          tone={status === "lost" ? "text-red-400" : "text-emerald-400"}
        />
      </div>

      <div className="mx-auto grid max-w-md grid-cols-5 gap-1.5 sm:gap-2.5">
        {board.map((isMine, i) => {
          const open = revealed.has(i);
          return (
            <motion.button
              key={i}
              type="button"
              disabled={!playing || open}
              onClick={() => reveal(i)}
              whileHover={playing && !open ? { y: -3 } : undefined}
              whileTap={playing && !open ? { scale: 0.92 } : undefined}
              className={`flex aspect-square items-center justify-center rounded-xl transition-colors ${
                open
                  ? isMine
                    ? "bg-red-950/60 ring-1 ring-red-500/50"
                    : "bg-[#0f212e] ring-1 ring-emerald-400/40"
                  : "bg-[#2f4553] shadow-[0_4px_0_#213743] hover:bg-[#3d5a6c] disabled:hover:bg-[#2f4553]"
              }`}
            >
              {open && (
                <motion.span initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 300, damping: 15 }}>
                  {isMine ? (
                    <Bomb className="h-7 w-7 text-red-400 drop-shadow-[0_0_8px_currentColor] sm:h-9 sm:w-9" />
                  ) : (
                    <Gem className="h-7 w-7 text-emerald-300 drop-shadow-[0_0_8px_currentColor] sm:h-9 sm:w-9" />
                  )}
                </motion.span>
              )}
            </motion.button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
        <div className="flex flex-col items-center gap-2 sm:items-start">
          <BetPicker bet={bet} setBet={setBet} disabled={playing} />
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#b1bad3]">
            Mines
            {MINE_OPTIONS.map((m) => (
              <button
                key={m}
                type="button"
                disabled={playing}
                onClick={() => setMines(m)}
                className={`h-8 w-10 rounded-md text-sm font-bold transition disabled:opacity-40 ${
                  mines === m ? "bg-red-500 text-white" : "bg-[#0f212e] hover:bg-[#213743]"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {playing ? (
          <ActionButton tone="green" onClick={() => cashOut()} disabled={safe === 0}>
            Cash out {fmt(Math.round(bet * current))}
          </ActionButton>
        ) : (
          <ActionButton onClick={start}>{status === "idle" ? "Start" : "Play again"}</ActionButton>
        )}
      </div>
    </div>
  );
};

export default MinesGame;
