import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Rocket } from "lucide-react";
import { useCredits } from "./credits";
import { ActionButton, BetPicker, Stat, fmt, fmtX } from "./ui";

// The multiplier climbs until a random crash point. Cash out before it crashes.
const GROWTH = 0.2; // multiplier = e^(GROWTH * seconds)
const AUTO_OPTIONS = [null, 1.5, 2, 5] as const;
const W = 400;
const H = 200;

const rollCrashPoint = () => Math.max(1, Math.floor((0.99 / (1 - Math.random())) * 100) / 100);

type Phase = "idle" | "running" | "crashed";

const CrashGame = () => {
  const { take, add } = useCredits();
  const [bet, setBet] = useState(10);
  const [auto, setAuto] = useState<number | null>(2);
  const [phase, setPhase] = useState<Phase>("idle");
  const [mult, setMult] = useState(1);
  const [elapsed, setElapsed] = useState(0);
  const [crashAt, setCrashAt] = useState(1);
  const [cashedAt, setCashedAt] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const cashedRef = useRef<number | null>(null);

  const cashOut = (m: number) => {
    if (cashedRef.current !== null) return;
    cashedRef.current = m;
    setCashedAt(m);
    add(Math.round(bet * m));
  };

  useEffect(() => {
    if (phase !== "running") return;
    const startedAt = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = (now - startedAt) / 1000;
      const m = Math.exp(GROWTH * t);
      if (m >= crashAt) {
        setMult(crashAt);
        setElapsed(Math.log(crashAt) / GROWTH);
        setPhase("crashed");
        setHistory((h) => [crashAt, ...h].slice(0, 8));
        return;
      }
      if (auto !== null && m >= auto) cashOut(auto);
      setMult(m);
      setElapsed(t);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, crashAt]);

  const start = () => {
    if (!take(bet)) return;
    cashedRef.current = null;
    setCashedAt(null);
    setMult(1);
    setElapsed(0);
    setCrashAt(rollCrashPoint());
    setPhase("running");
  };

  // Curve from 0 to now, scaled so it always fills the chart.
  const maxT = Math.max(elapsed, 6);
  const maxM = Math.max(mult, 2);
  const points = Array.from({ length: 41 }, (_, i) => {
    const t = (elapsed * i) / 40;
    const m = Math.exp(GROWTH * t);
    return [(t / maxT) * W, H - ((m - 1) / (maxM - 1)) * H] as const;
  });
  const line = points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const [tipX, tipY] = points[points.length - 1];
  const crashed = phase === "crashed";

  return (
    <div>
      <div className="mb-3 grid grid-cols-3 gap-2">
        <Stat label="Auto cash out" value={auto === null ? "Off" : fmtX(auto)} />
        <Stat label="Bet" value={fmt(bet)} />
        <Stat
          label={cashedAt !== null ? "Won" : crashed ? "Lost" : "Payout"}
          value={fmt(Math.round(bet * (cashedAt ?? mult)))}
          tone={cashedAt !== null ? "text-emerald-400" : crashed ? "text-red-400" : "text-white"}
        />
      </div>

      <div className="relative overflow-hidden rounded-2xl bg-[#0f212e]">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-52 w-full sm:h-64" preserveAspectRatio="none">
          <defs>
            <linearGradient id="crash-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={crashed ? "#ef4444" : "#f59e0b"} stopOpacity="0.45" />
              <stop offset="100%" stopColor={crashed ? "#ef4444" : "#f59e0b"} stopOpacity="0" />
            </linearGradient>
          </defs>
          {phase !== "idle" && (
            <>
              <path d={`${line} L${tipX},${H} L0,${H} Z`} fill="url(#crash-fill)" />
              <path d={line} fill="none" stroke={crashed ? "#ef4444" : "#fbbf24"} strokeWidth="3" vectorEffect="non-scaling-stroke" />
            </>
          )}
        </svg>

        {phase === "running" && (
          <Rocket
            className="pointer-events-none absolute h-7 w-7 -translate-x-1/2 -translate-y-1/2 rotate-45 text-amber-300 drop-shadow-[0_0_10px_rgba(251,191,36,0.9)]"
            style={{ left: `${(tipX / W) * 100}%`, top: `${(tipY / H) * 100}%` }}
          />
        )}

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <motion.p
            animate={crashed ? { scale: [1.3, 1] } : undefined}
            className={`font-display text-5xl font-black tabular-nums sm:text-7xl ${crashed ? "text-red-400" : "text-white"}`}
          >
            {fmtX(mult)}
          </motion.p>
          {crashed && <p className="mt-1 text-sm font-black uppercase tracking-[0.3em] text-red-400">Crashed</p>}
          {cashedAt !== null && (
            <p className="mt-1 rounded-md bg-emerald-500/20 px-2 py-0.5 text-sm font-bold text-emerald-300">Cashed out at {fmtX(cashedAt)}</p>
          )}
          {phase === "idle" && <p className="mt-1 text-xs uppercase tracking-[0.25em] text-[#b1bad3]">Place a bet to launch</p>}
        </div>
      </div>

      {history.length > 0 && (
        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          {history.map((h, i) => (
            <span key={i} className={`rounded-md px-2 py-0.5 text-xs font-bold ${h >= 2 ? "bg-emerald-500/15 text-emerald-300" : "bg-[#0f212e] text-[#b1bad3]"}`}>
              {fmtX(h)}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
        <div className="flex flex-col items-center gap-2 sm:items-start">
          <BetPicker bet={bet} setBet={setBet} disabled={phase === "running"} />
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#b1bad3]">
            Auto
            {AUTO_OPTIONS.map((a) => (
              <button
                key={String(a)}
                type="button"
                disabled={phase === "running"}
                onClick={() => setAuto(a)}
                className={`h-8 rounded-md px-2 text-sm font-bold transition disabled:opacity-40 ${
                  auto === a ? "bg-[#1475e1] text-white" : "bg-[#0f212e] hover:bg-[#213743]"
                }`}
              >
                {a === null ? "Off" : `${a}x`}
              </button>
            ))}
          </div>
        </div>

        {phase === "running" ? (
          <ActionButton tone="green" onClick={() => cashOut(mult)} disabled={cashedAt !== null}>
            {cashedAt !== null ? "Cashed out" : `Cash out ${fmt(Math.round(bet * mult))}`}
          </ActionButton>
        ) : (
          <ActionButton onClick={start}>Launch</ActionButton>
        )}
      </div>
    </div>
  );
};

export default CrashGame;
