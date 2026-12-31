import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";
import {
  getHardcodedStakeLeaderboard,
  getStakeLeaderboard,
  STAKE_EVENT,
  STAKE_RAFFLES,
  type StakeRaffle,
} from "@/lib/stakeSheet";
import PlayerAvatar from "@/components/PlayerAvatar";
import { Tilt } from "@/components/ScrollEffects";
import { LINKS } from "@/lib/brand";
import {
  Crown,
  Trophy,
  Medal,
  Timer,
  Sparkles,
  TrendingUp,
  Gem,
  Search,
  ChevronRight,
  ShieldCheck,
  Star,
  Wifi,
  Lock,
  Ticket,
  Flashlight,
  Camera,
} from "lucide-react";

type LeaderboardPlayer = {
  rank: number;
  player?: string;
  name?: string;
  wagered: number;
  prize: number | string;
  created_at?: string;
};

type CountdownParts = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  ended: boolean;
};

const TOP_VISIBLE_COUNT = 10;

type PrizeCurrency = "$" | "₱";

const parsePrizeValue = (value?: number | string | null) => {
  if (typeof value === "string") {
    const trimmed = value.trim();
    const currency: PrizeCurrency = trimmed.startsWith("$") ? "$" : "₱";
    const amount = Number(trimmed.replace(/[^0-9.-]+/g, ""));

    return {
      amount: Number.isFinite(amount) ? amount : 0,
      currency,
    };
  }

  const amount = Number(value || 0);

  return {
    amount: Number.isFinite(amount) ? amount : 0,
    currency: "₱" as PrizeCurrency,
  };
};

const formatMoney = (value?: number | string, currency: PrizeCurrency = "$") => {
  if (typeof value === "string") {
    const parsed = parsePrizeValue(value);

    return `${parsed.currency}${parsed.amount.toLocaleString(undefined, {
      maximumFractionDigits: 0,
    })}`;
  }

  const amount = Number(value || 0);

  return `${currency}${(Number.isFinite(amount) ? amount : 0).toLocaleString(
    undefined,
    {
      maximumFractionDigits: 0,
    }
  )}`;
};

const formatPrize = (value?: number | string) => {
  const parsed = parsePrizeValue(value);

  return `${parsed.currency}${parsed.amount.toLocaleString(undefined, {
    maximumFractionDigits: 0,
  })}`;
};

const USD_TO_PHP_RATE = 61.68; // Approximate conversion rate

const convertToUSD = (value?: number | string): number => {
  const parsed = parsePrizeValue(value);
  
  if (parsed.currency === "$") {
    return parsed.amount;
  }
  
  return parsed.amount / USD_TO_PHP_RATE;
};

const convertToPHP = (value?: number | string): number => {
  const parsed = parsePrizeValue(value);
  
  if (parsed.currency === "₱") {
    return parsed.amount;
  }
  
  return parsed.amount * USD_TO_PHP_RATE;
};

const getMonthKey = (dateValue?: string) => {
  if (!dateValue) return "Unknown";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "Unknown";

  return date.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
};

const getCurrentMonthKey = () => {
  return new Date().toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
};

const getRankVisual = (rank: number) => {
  if (rank === 1) {
    return {
      icon: <Crown className="h-5 w-5" />,
      label: "Champion",
      medal: "🥇",
      glow: "from-yellow-300/25 via-amber-400/10 to-transparent",
      border: "border-yellow-300/35",
      badge: "bg-yellow-300 text-black",
      text: "text-yellow-100",
    };
  }

  if (rank === 2) {
    return {
      icon: <Trophy className="h-5 w-5" />,
      label: "Runner Up",
      medal: "🥈",
      glow: "from-slate-200/25 via-violet-300/10 to-transparent",
      border: "border-slate-200/30",
      badge: "bg-slate-100 text-black",
      text: "text-slate-100",
    };
  }

  if (rank === 3) {
    return {
      icon: <Medal className="h-5 w-5" />,
      label: "Third Place",
      medal: "🥉",
      glow: "from-orange-300/22 via-violet-300/10 to-transparent",
      border: "border-orange-300/30",
      badge: "bg-orange-300 text-black",
      text: "text-orange-100",
    };
  }

  return {
    icon: <Star className="h-4 w-4" />,
    label: "Contender",
    medal: "#",
    glow: "from-violet-300/14 via-violet-400/8 to-transparent",
    border: "border-white/10",
    badge: "bg-white/10 text-white",
    text: "text-white",
  };
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" } },
};

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

// Counts up from the previous value to the new one once scrolled into view.
const CountUp = ({
  value,
  format,
  duration = 1.4,
}: {
  value: number;
  format: (n: number) => string;
  duration?: number;
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const motionValue = useMotionValue(0);
  const text = useTransform(motionValue, (v) => format(v));

  useEffect(() => {
    if (!inView) return;
    const controls = animate(motionValue, value, { duration, ease: "easeOut" });
    return () => controls.stop();
  }, [inView, value, duration, motionValue]);

  return <motion.span ref={ref}>{text}</motion.span>;
};

// Countdown digit that slides when its value changes.
const FlipDigit = ({ value }: { value: number }) => {
  const text = String(value).padStart(2, "0");

  return (
    <span className="relative inline-block h-[1em] overflow-hidden leading-none">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={text}
          className="inline-block"
          initial={{ y: "-100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "100%", opacity: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
};

// ---------- iPhone 18 Pro Max showcase ----------
// Real 3D model: two faces plus side rails give the phone thickness while it turns.
const PHONE_W = 140;
const PHONE_H = 290;
const PHONE_DEPTH = 9;

const PHONE_FINISHES = [
  {
    name: "Deep Blue",
    swatch: "#2b3352",
    frame:
      "linear-gradient(135deg,#5b6a93 0%,#262e4a 20%,#8d9ac0 38%,#323b5c 56%,#1c2238 74%,#6e7ba3 90%,#2b3352 100%)",
    rail: "linear-gradient(90deg,#1c2238 0%,#7d8ab3 45%,#2b3352 100%)",
    back: "linear-gradient(160deg,#3b4566 0%,#28304d 50%,#181d31 100%)",
  },
  {
    name: "Cosmic Orange",
    swatch: "#d9682f",
    frame:
      "linear-gradient(135deg,#f2a06b 0%,#9c3f14 20%,#f7b98d 38%,#b9521f 56%,#7d3010 74%,#eb915a 90%,#a8461a 100%)",
    rail: "linear-gradient(90deg,#7d3010 0%,#f2a06b 45%,#a8461a 100%)",
    back: "linear-gradient(160deg,#e98a4f 0%,#cc5f28 50%,#9c4218 100%)",
  },
  {
    name: "Silver",
    swatch: "#d9dae0",
    frame:
      "linear-gradient(135deg,#f4f4f6 0%,#9d9ea6 20%,#ffffff 38%,#b4b5bd 56%,#8a8b93 74%,#e9e9ee 90%,#a5a6ae 100%)",
    rail: "linear-gradient(90deg,#8a8b93 0%,#f4f4f6 45%,#a5a6ae 100%)",
    back: "linear-gradient(160deg,#f1f1f4 0%,#d6d7dd 50%,#b6b7bf 100%)",
  },
] as const;

type PhoneFinish = (typeof PHONE_FINISHES)[number];

const usePhoneClock = () => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(interval);
  }, []);

  return now;
};

// Action button + volume rocker on the left, side button + Camera Control on the right.
const PhoneButtons = ({ finish }: { finish: PhoneFinish }) => (
  <>
    {[
      { top: "17%", height: "5%" },
      { top: "26%", height: "9%" },
      { top: "37%", height: "9%" },
    ].map((button) => (
      <span
        key={button.top}
        className="absolute -left-[2.5px] w-[3px] rounded-l-[2px] shadow-[-1px_0_1px_rgba(0,0,0,0.35)]"
        style={{ top: button.top, height: button.height, background: finish.rail }}
      />
    ))}
    <span
      className="absolute -right-[2.5px] top-[29%] h-[13%] w-[3px] rounded-r-[2px] shadow-[1px_0_1px_rgba(0,0,0,0.35)]"
      style={{ background: finish.rail }}
    />
    <span className="absolute -right-[2px] top-[62%] h-[7%] w-[2.5px] rounded-r-[2px] bg-gradient-to-b from-zinc-600 via-zinc-300 to-zinc-700 ring-[0.5px] ring-black/40" />
  </>
);

const PhoneRail = ({ side, finish }: { side: "left" | "right"; finish: PhoneFinish }) => (
  <div
    className="absolute rounded-full"
    style={{
      width: PHONE_DEPTH,
      height: PHONE_H - 60,
      top: 30,
      left: (PHONE_W - PHONE_DEPTH) / 2,
      background: finish.rail,
      transform: `rotateY(${side === "left" ? -90 : 90}deg) translateZ(${PHONE_W / 2 - 1}px)`,
    }}
  />
);

const StatusBar = () => (
  <div className="absolute inset-x-[15px] top-[10px] flex items-center justify-between text-[7px] font-semibold leading-none text-white">
    <span className="tracking-tight">XHARRY</span>
    <span className="flex items-center gap-[3px]">
      <span className="flex items-end gap-[1px]">
        {[3, 4.5, 6, 7.5].map((h) => (
          <span key={h} className="w-[1.5px] rounded-[0.5px] bg-white" style={{ height: h }} />
        ))}
      </span>
      <Wifi className="h-[8px] w-[8px]" strokeWidth={3} />
      <span className="relative flex h-[6.5px] w-[13px] items-center rounded-[2px] border-[0.75px] border-white/50 p-[0.75px]">
        <span className="h-full w-[80%] rounded-[1px] bg-white" />
        <span className="absolute -right-[2px] h-[2.5px] w-[1px] rounded-r-full bg-white/50" />
      </span>
    </span>
  </div>
);

// Pill that grows into a "live activity" every few seconds.
const DynamicIsland = () => (
  <motion.div
    className="absolute left-1/2 top-[7px] flex h-[13px] -translate-x-1/2 items-center justify-between overflow-hidden rounded-full bg-black px-[3px] shadow-[0_0_0_0.5px_rgba(255,255,255,0.06)]"
    animate={{ width: [40, 40, 104, 104, 40], height: [13, 13, 18, 18, 13] }}
    transition={{ duration: 8, times: [0, 0.5, 0.56, 0.9, 0.96], repeat: Infinity, ease: "easeInOut" }}
  >
    <motion.span
      className="flex items-center gap-[3px]"
      animate={{ opacity: [0, 0, 1, 1, 0] }}
      transition={{ duration: 8, times: [0, 0.54, 0.6, 0.88, 0.92], repeat: Infinity }}
    >
      <span className="grid h-[12px] w-[12px] place-items-center rounded-full bg-violet-500">
        <Ticket className="h-[7px] w-[7px] text-white" strokeWidth={2.5} />
      </span>
      <span className="whitespace-nowrap text-[6px] font-semibold text-white/85">Raffle entry</span>
    </motion.span>
    <motion.span
      className="pr-[3px] text-[7px] font-bold text-emerald-400"
      animate={{ opacity: [0, 0, 1, 1, 0] }}
      transition={{ duration: 8, times: [0, 0.54, 0.6, 0.88, 0.92], repeat: Infinity }}
    >
      +1
    </motion.span>
    {/* Front camera lens */}
    <span className="absolute right-[5px] top-1/2 h-[5px] w-[5px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#3b3f6b,#0a0b14_70%)]" />
  </motion.div>
);

const PhoneFront = ({ finish, now }: { finish: PhoneFinish; now: Date }) => {
  const time = now
    .toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    .replace(/\s?[AP]M$/i, "");
  const date = now.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div
      className="absolute inset-0 rounded-[30px] p-[2.5px]"
      style={{
        background: finish.frame,
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        transform: `translateZ(${PHONE_DEPTH / 2}px)`,
      }}
    >
      <PhoneButtons finish={finish} />
      <div className="relative h-full w-full rounded-[27.5px] bg-black p-[4px] shadow-[inset_0_0_0_0.5px_rgba(255,255,255,0.08)]">
        <div className="relative h-full w-full overflow-hidden rounded-[23.5px] bg-[#0a0716]">
          {/* Wallpaper */}
          <div className="absolute inset-0 bg-[radial-gradient(120%_70%_at_50%_0%,#4c1d95_0%,transparent_60%),radial-gradient(90%_60%_at_100%_100%,#be185d_0%,transparent_60%),radial-gradient(80%_60%_at_0%_80%,#1d4ed8_0%,transparent_65%)]" />
          <motion.div
            className="absolute -inset-1/2 bg-[conic-gradient(from_0deg,transparent,rgba(167,139,250,0.35),transparent_40%,rgba(236,72,153,0.25),transparent_70%)] blur-2xl"
            animate={{ rotate: 360 }}
            transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          />

          <StatusBar />
          <DynamicIsland />

          <div className="absolute inset-x-0 top-[34px] flex flex-col items-center text-white">
            <Lock className="h-[7px] w-[7px] text-white/80" strokeWidth={3} />
            <p className="mt-[5px] text-[7.5px] font-semibold text-white/85">{date}</p>
            <p className="text-[46px] font-bold leading-[0.95] tracking-[-0.04em] text-white/95 [text-shadow:0_2px_12px_rgba(0,0,0,0.25)]">
              {time}
            </p>
          </div>

          {/* Notification */}
          <motion.div
            className="absolute inset-x-[7px] bottom-[50px] flex items-start gap-[5px] rounded-[11px] bg-white/[0.18] p-[6px] ring-[0.5px] ring-white/20"
            animate={{ y: [14, 0, 0, 14], opacity: [0, 1, 1, 0], scale: [0.96, 1, 1, 0.96] }}
            transition={{ duration: 5, times: [0, 0.1, 0.85, 1], repeat: Infinity, repeatDelay: 1.5, ease: "easeOut" }}
          >
            <span className="grid h-[17px] w-[17px] shrink-0 place-items-center rounded-[5px] bg-gradient-to-br from-violet-400 to-violet-700 text-[8px] font-black text-white">
              X
            </span>
            <span className="min-w-0 flex-1 text-left leading-[1.25]">
              <span className="flex items-center justify-between">
                <span className="text-[6.5px] font-bold text-white">XHARRY Raffle</span>
                <span className="text-[5.5px] text-white/60">now</span>
              </span>
              <span className="block text-[6px] text-white/85">
                $15k wagered. You're in the iPhone 18 Pro Max draw.
              </span>
            </span>
          </motion.div>

          {/* Lock screen shortcuts */}
          <div className="absolute inset-x-[16px] bottom-[18px] flex justify-between">
            {[Flashlight, Camera].map((Icon, i) => (
              <span key={i} className="grid h-[23px] w-[23px] place-items-center rounded-full bg-black/40 ring-[0.5px] ring-white/10">
                <Icon className="h-[10px] w-[10px] text-white" strokeWidth={2.2} />
              </span>
            ))}
          </div>
          <div className="absolute bottom-[6px] left-1/2 h-[3px] w-[44px] -translate-x-1/2 rounded-full bg-white/85" />

          {/* Glass reflection */}
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.16)_0%,rgba(255,255,255,0.03)_30%,transparent_45%)]" />
          <motion.div
            className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.12] to-transparent"
            animate={{ left: ["-80%", "180%"] }}
            transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 4, ease: "easeInOut" }}
          />
        </div>
      </div>
    </div>
  );
};

const CameraLens = ({ className }: { className: string }) => (
  <div
    className={`absolute h-[29px] w-[29px] rounded-full p-[2px] shadow-[0_2px_5px_rgba(0,0,0,0.55)] ${className}`}
    style={{ background: "linear-gradient(145deg,#b3b0be,#2c2a33 55%,#8d8a97)" }}
  >
    <div className="h-full w-full rounded-full bg-[#050508] p-[3.5px]">
      <div className="relative h-full w-full rounded-full bg-[radial-gradient(circle_at_50%_50%,#05060c_0%,#141a3a_42%,#2d1f55_68%,#05060a_100%)] ring-[0.5px] ring-white/15">
        <span className="absolute inset-[30%] rounded-full bg-[radial-gradient(circle,#0b1030,#000)]" />
        <span className="absolute left-[20%] top-[16%] h-[26%] w-[26%] rounded-full bg-white/40 blur-[0.8px]" />
        <span className="absolute bottom-[22%] right-[22%] h-[10%] w-[10%] rounded-full bg-violet-300/60" />
      </div>
    </div>
  </div>
);

const PhoneBack = ({ finish }: { finish: PhoneFinish }) => (
  <div
    className="absolute inset-0 rounded-[30px] p-[2.5px]"
    style={{
      background: finish.frame,
      backfaceVisibility: "hidden",
      WebkitBackfaceVisibility: "hidden",
      transform: `rotateY(180deg) translateZ(${PHONE_DEPTH / 2}px)`,
    }}
  >
    <PhoneButtons finish={finish} />
    <div
      className="relative h-full w-full overflow-hidden rounded-[27.5px]"
      style={{ background: finish.back }}
    >
      {/* Full-width camera plateau */}
      <div
        className="absolute inset-x-0 top-0 h-[30%] rounded-b-[20px] shadow-[0_8px_16px_rgba(0,0,0,0.35)] ring-[0.5px] ring-white/15"
        style={{ background: finish.back }}
      >
        <div className="absolute inset-0 rounded-b-[20px] bg-gradient-to-b from-white/20 via-white/5 to-black/10" />
        <div className="absolute left-[7px] top-[7px] h-[72px] w-[72px] rounded-[20px] bg-black/30 ring-[0.5px] ring-white/15">
          <CameraLens className="left-[5px] top-[5px]" />
          <CameraLens className="bottom-[5px] left-[5px]" />
          <CameraLens className="right-[4px] top-1/2 -translate-y-1/2" />
        </div>
        {/* Flash, LiDAR, mic */}
        <span className="absolute right-[16px] top-[16px] h-[11px] w-[11px] rounded-full bg-[radial-gradient(circle,#fffbea,#e8dcb0_55%,#8f8565)] ring-[0.5px] ring-black/40" />
        <span className="absolute bottom-[16px] right-[16px] grid h-[10px] w-[10px] place-items-center rounded-full bg-[#0b0b10] ring-[0.5px] ring-white/20">
          <span className="h-[4px] w-[4px] rounded-full bg-[#1e1b2e]" />
        </span>
        <span className="absolute right-[34px] top-[20px] h-[2.5px] w-[2.5px] rounded-full bg-black/60" />
      </div>

      <div className="absolute inset-0 bg-[linear-gradient(115deg,transparent_35%,rgba(255,255,255,0.14)_48%,transparent_62%)]" />
    </div>
  </div>
);

const IPhoneShowcase = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduceMotion = useReducedMotion();
  const now = usePhoneClock();
  const [turns, setTurns] = useState(0);
  const [finishIndex, setFinishIndex] = useState(0);
  const finish = PHONE_FINISHES[finishIndex];

  const tiltX = useSpring(0, { stiffness: 150, damping: 18 });
  const tiltY = useSpring(0, { stiffness: 150, damping: 18 });

  // Rest on the screen a little longer than on the back, and pause off-screen.
  useEffect(() => {
    if (reduceMotion || !inView) return;
    const timeout = window.setTimeout(
      () => setTurns((t) => t + 1),
      turns % 2 === 0 ? 5200 : 3600
    );
    return () => window.clearTimeout(timeout);
  }, [turns, inView, reduceMotion]);

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    tiltY.set(((event.clientX - rect.left) / rect.width - 0.5) * 26);
    tiltX.set(-((event.clientY - rect.top) / rect.height - 0.5) * 16);
  };

  const resetTilt = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  const selectFinish = (index: number) => {
    setFinishIndex(index);
    // Show off the new colour on the back.
    setTurns((t) => (t % 2 === 0 ? t + 1 : t));
  };

  return (
    <div ref={ref} className="relative flex h-full w-full flex-col items-center justify-center">
      <motion.div
        className="absolute left-1/2 top-1/2 h-64 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
        style={{ background: finish.swatch }}
        animate={{ opacity: [0.25, 0.45, 0.25], scale: [0.9, 1.05, 0.9] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />

      <button
        type="button"
        aria-label="Flip the iPhone"
        onClick={() => setTurns((t) => t + 1)}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
        className="relative flex flex-1 items-center justify-center outline-none [-webkit-tap-highlight-color:transparent] [perspective:1100px] focus-visible:ring-2 focus-visible:ring-violet-300/50 rounded-3xl px-8"
      >
        <motion.div
          className="absolute bottom-3 h-3 w-28 rounded-[100%] bg-black/80 blur-md"
          animate={reduceMotion ? undefined : { scaleX: [1, 0.78, 1], opacity: [0.75, 0.45, 0.75] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          style={{ transformStyle: "preserve-3d" }}
          animate={reduceMotion ? undefined : { y: [0, -10, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <motion.div style={{ rotateX: tiltX, rotateY: tiltY, transformStyle: "preserve-3d" }}>
            <motion.div
              className="relative"
              style={{ width: PHONE_W, height: PHONE_H, transformStyle: "preserve-3d" }}
              animate={{ rotateY: turns * 180 }}
              transition={{ duration: reduceMotion ? 0 : 1.2, ease: [0.65, 0, 0.35, 1] }}
            >
              <PhoneRail side="left" finish={finish} />
              <PhoneRail side="right" finish={finish} />
              <PhoneFront finish={finish} now={now} />
              <PhoneBack finish={finish} />
            </motion.div>
          </motion.div>
        </motion.div>
      </button>

      <div className="relative mt-1 flex items-center gap-3 rounded-full border border-white/10 bg-black/40 py-1.5 pl-3 pr-1.5">
        <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/55">
          {finish.name}
        </span>
        <span className="flex gap-1">
          {PHONE_FINISHES.map((option, index) => (
            <button
              key={option.name}
              type="button"
              aria-label={`Show ${option.name}`}
              aria-pressed={index === finishIndex}
              onClick={() => selectFinish(index)}
              className={`h-7 w-7 rounded-full p-[3px] transition ${
                index === finishIndex ? "ring-2 ring-white/80" : "ring-1 ring-white/15 hover:ring-white/40"
              }`}
            >
              <span className="block h-full w-full rounded-full" style={{ background: option.frame }} />
            </button>
          ))}
        </span>
      </div>
      <p className="relative mt-2 text-[10px] font-semibold text-white/35">Tap the phone to flip it</p>
    </div>
  );
};

// Falling cash + coins behind a golden ticket that keeps "drawing" ticket numbers.
const FALLING_BILLS = [
  { left: "6%", delay: 0, duration: 3.6, rotate: 220 },
  { left: "20%", delay: 1.4, duration: 4.2, rotate: -180 },
  { left: "34%", delay: 0.6, duration: 3.2, rotate: 160 },
  { left: "52%", delay: 2.1, duration: 3.9, rotate: -240 },
  { left: "66%", delay: 0.3, duration: 3.4, rotate: 200 },
  { left: "78%", delay: 1.8, duration: 4.4, rotate: -160 },
  { left: "88%", delay: 1, duration: 3.7, rotate: 260 },
];

const FALLING_COINS = [
  { left: "12%", delay: 0.8, duration: 2.4 },
  { left: "28%", delay: 2.2, duration: 2.1 },
  { left: "46%", delay: 1.2, duration: 2.6 },
  { left: "60%", delay: 0.2, duration: 2.2 },
  { left: "74%", delay: 1.6, duration: 2.5 },
  { left: "92%", delay: 2.6, duration: 2.3 },
];

const MoneyRaffle = ({ ticketLabel, prize, badge }: Pick<StakeRaffle, "ticketLabel" | "prize" | "badge">) => {
  const [ticket, setTicket] = useState(1000);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTicket(Math.floor(1000 + Math.random() * 9000));
    }, 1100);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="relative mx-auto h-full w-full overflow-hidden">
      <motion.div
        className="absolute inset-x-10 top-10 bottom-10 rounded-full bg-emerald-500/30 blur-3xl"
        animate={{ opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      />

      {FALLING_BILLS.map((bill, i) => (
        <motion.div
          key={`bill-${i}`}
          className="absolute -top-8 flex h-6 w-12 items-center justify-center rounded-[3px] border border-emerald-200/60 bg-gradient-to-br from-emerald-300 via-emerald-500 to-emerald-700 shadow-[0_4px_10px_rgba(0,0,0,0.4)]"
          style={{ left: bill.left }}
          animate={{
            y: [0, 400],
            x: [0, 14, -14, 8, 0],
            rotate: [0, bill.rotate],
            rotateX: [0, 180, 360],
          }}
          transition={{
            duration: bill.duration,
            delay: bill.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <div className="absolute inset-[3px] rounded-[2px] border border-emerald-100/40" />
          <span className="grid h-4 w-4 place-items-center rounded-full bg-emerald-100/80 text-[9px] font-black text-emerald-800">
            $
          </span>
        </motion.div>
      ))}

      {FALLING_COINS.map((coin, i) => (
        <motion.div
          key={`coin-${i}`}
          className="absolute -top-5 grid h-4 w-4 place-items-center rounded-full border border-yellow-100 bg-gradient-to-br from-yellow-200 via-amber-400 to-amber-600 text-[8px] font-black text-amber-900 shadow-[0_0_8px_rgba(251,191,36,0.6)]"
          style={{ left: coin.left }}
          animate={{ y: [0, 390], rotateY: [0, 720] }}
          transition={{ duration: coin.duration, delay: coin.delay, repeat: Infinity, ease: "easeIn" }}
        >
          $
        </motion.div>
      ))}

      {/* Golden raffle ticket */}
      <div className="absolute inset-0 flex flex-col items-center justify-center [perspective:800px]">
        <motion.div
          className="relative w-48 overflow-hidden rounded-2xl bg-gradient-to-br from-yellow-200 via-amber-400 to-amber-600 p-[2px] shadow-[0_15px_40px_rgba(245,158,11,0.45)]"
          animate={{ rotateZ: [-4, 4, -4], rotateY: [-12, 12, -12], y: [0, -6, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="relative rounded-[0.9rem] bg-gradient-to-br from-[#1a1206] to-[#2b1d07] px-4 py-3">
            {/* Ticket notches */}
            <div className="absolute -left-2 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-amber-500" />
            <div className="absolute -right-2 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-amber-500" />
            <div className="absolute inset-y-2 left-1/2 border-l border-dashed border-amber-300/20" />

            <p className="text-[8px] font-black uppercase tracking-[0.3em] text-amber-200/70">
              {ticketLabel}
            </p>
            <motion.p
              className="bg-[linear-gradient(110deg,#fde68a,40%,#ffffff,50%,#f59e0b,60%,#fde68a)] bg-[length:250%_100%] bg-clip-text text-3xl font-black leading-tight text-transparent"
              animate={{ backgroundPosition: ["100% 0", "-150% 0"] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
            >
              {prize}
            </motion.p>
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-amber-100">
              Buy Bonus
            </p>

            <div className="mt-2 flex items-center justify-center gap-1 rounded-lg bg-black/50 py-1 font-mono text-sm font-black text-emerald-300">
              <span className="text-[9px] text-white/40">NO.</span>
              <span className="relative inline-block h-5 overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={ticket}
                    className="inline-block"
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 20, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    #{ticket}
                  </motion.span>
                </AnimatePresence>
              </span>
            </div>
          </div>

          <motion.div
            className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent"
            animate={{ left: ["-50%", "150%"] }}
            transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 1.6, ease: "easeInOut" }}
          />
        </motion.div>

        <motion.div
          className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-300/30 bg-emerald-500/15 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-emerald-200"
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 1.6, repeat: Infinity }}
        >
          {badge}
        </motion.div>
      </div>
    </div>
  );
};

export default function StakeLeaderboard() {
  const [activeView, setActiveView] = useState<"current" | "previous">(
    "current"
  );
  const [playerSearch, setPlayerSearch] = useState("");
  const [currentLeaderboard, setCurrentLeaderboard] = useState<
    LeaderboardPlayer[]
  >([]);
  const [leaderboardHistory, setLeaderboardHistory] = useState<
    LeaderboardPlayer[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [eventDateDisplay, setEventDateDisplay] = useState("");
  const [eventEndDate, setEventEndDate] = useState<Date | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<CountdownParts>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    ended: false,
  });

  useEffect(() => {
    if (!eventEndDate) return;

    const updateCountdown = () => {
      const distance = eventEndDate.getTime() - Date.now();

      if (distance < 0) {
        setCountdown({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          ended: true,
        });
        return;
      }

      setCountdown({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor(
          (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
        ),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000),
        ended: false,
      });
    };

    updateCountdown();

    const interval = window.setInterval(updateCountdown, 1000);

    return () => window.clearInterval(interval);
  }, [eventEndDate]);

  const fetchWinners = async () => {
    // Live data from the Apps Script; fall back to the local snapshot if it fails.
    let current = getHardcodedStakeLeaderboard();
    let error: string | null = null;

    try {
      const live = await getStakeLeaderboard();
      if (live.players.length > 0) {
        current = live;
      } else if (current.players.length === 0) {
        error =
          "No leaderboard rows were returned. Refresh the sheet by running updateStakeLeaderboard in Apps Script, then check its execution log.";
      }
    } catch (err) {
      console.error(err);
      if (current.players.length === 0) {
        error =
          "Couldn't load leaderboard data. Check the Apps Script deployment and refresh the sheet.";
      }
    }

    setLeaderboardHistory([]);

    const startDate = new Date(current.startDate);
    const endDate = new Date(current.endDate);

    const ranked = current.players.map((player, index) => {
      const rank = index + 1;
      const prizeObj = STAKE_EVENT.distribution.find((p) => p.place === rank);

      return {
        rank,
        player: player.player,
        name: player.player,
        wagered: player.wagered,
        prize: prizeObj?.amount ?? 0,
      };
    });

    setCurrentLeaderboard(ranked);
    setUpdatedAt(current.updatedAt);
    setFetchError(error);

    const options: Intl.DateTimeFormatOptions = {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "Asia/Manila",
    };

    setEventDateDisplay(
      `${startDate.toLocaleDateString(undefined, options)} - ${endDate.toLocaleDateString(undefined, options)}`
    );
    setEventEndDate((prev) =>
      prev?.getTime() === endDate.getTime() ? prev : endDate
    );
    setLoading(false);
  };

  useEffect(() => {
    fetchWinners();

    const interval = window.setInterval(fetchWinners, 60000);

    return () => window.clearInterval(interval);
  }, []);

  const currentMonthKey = getCurrentMonthKey();

  const historyByMonth = useMemo(() => {
    return leaderboardHistory.reduce((acc, item) => {
      const key = getMonthKey(item.created_at);

      if (!acc[key]) acc[key] = [];
      acc[key].push(item);

      return acc;
    }, {} as Record<string, LeaderboardPlayer[]>);
  }, [leaderboardHistory]);

  const previousMonthKey = useMemo(() => {
    return Object.keys(historyByMonth)
      .filter((month) => month !== currentMonthKey && month !== "Unknown")
      .sort((a, b) => {
        const aDate = new Date(a);
        const bDate = new Date(b);

        return bDate.getTime() - aDate.getTime();
      })[0];
  }, [historyByMonth, currentMonthKey]);

  const previousLeaderboard = useMemo(() => {
    if (!previousMonthKey) return [];

    return [...(historyByMonth[previousMonthKey] || [])]
      .sort((a, b) => Number(b.wagered || 0) - Number(a.wagered || 0))
      .map((player, index) => ({
        ...player,
        rank: index + 1,
        player: player.player || player.name || "—",
        name: player.name || player.player || "—",
        wagered: Number(player.wagered || 0),
        prize: player.prize ?? 0,
      }));
  }, [historyByMonth, previousMonthKey]);

  const selectedLeaderboard =
    activeView === "current" ? currentLeaderboard : previousLeaderboard;

  const normalizedPlayerSearch = playerSearch.trim().toLowerCase();

  const searchedPlayer = useMemo(() => {
    if (!normalizedPlayerSearch) return null;

    return (
      selectedLeaderboard.find((player) => {
        const playerName = String(player.player || "").toLowerCase();
        const name = String(player.name || "").toLowerCase();

        return (
          playerName.includes(normalizedPlayerSearch) ||
          name.includes(normalizedPlayerSearch)
        );
      }) || null
    );
  }, [selectedLeaderboard, normalizedPlayerSearch]);

  const searchedPlayerIsTopVisible = Boolean(
    searchedPlayer && Number(searchedPlayer.rank || 0) <= TOP_VISIBLE_COUNT
  );

  const displayForLeaderboard = (name?: string) => name || "—";

  const displayData = useMemo(() => {
    return selectedLeaderboard.slice(0, TOP_VISIBLE_COUNT).map((player, index) => {
      const rank = Number(player.rank) || index + 1;
      const shownName = player.player || player.name || "—";
      return {
        rank,
        player: shownName,
        name: shownName,
        wagered: Number(player.wagered || 0),
        prize:
          player.prize ??
          (activeView === "current"
            ? STAKE_EVENT.distribution.find((p) => p.place === rank)?.amount ?? 0
            : 0),
        created_at: player.created_at,
      };
    });
  }, [selectedLeaderboard, activeView]);

  const top3 = displayData.slice(0, 3);
  const tableData = displayData.slice(3);

  const totalWagered = selectedLeaderboard.reduce(
    (sum, player) => sum + Number(player.wagered || 0),
    0
  );

  const totalPrizeCurrency: PrizeCurrency = selectedLeaderboard.some(
    (player) => parsePrizeValue(player.prize).currency === "$"
  )
    ? "$"
    : "₱";

  const totalPrize =
    activeView === "current"
      ? STAKE_EVENT.totalPrize
      : selectedLeaderboard.reduce(
          (sum, player) => sum + parsePrizeValue(player.prize).amount,
          0
        );

  const timerItems = [
    { label: "Days", value: countdown.days },
    { label: "Hours", value: countdown.hours },
    { label: "Minutes", value: countdown.minutes },
    { label: "Seconds", value: countdown.seconds },
  ];

  const activeDateLabel =
    activeView === "current"
      ? eventDateDisplay || "Loading dates..."
      : previousMonthKey || "No previous leaderboard yet";

  return (
    <section
      id="leaderboards"
      className="relative isolate overflow-hidden bg-gradient-to-br from-violet-900/6 via-black/50 to-violet-700/6 px-4 py-14 text-white md:px-6 md:py-20"
    >
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-10%,rgba(205,212,224,0.18),transparent_30%),radial-gradient(circle_at_15%_20%,rgba(205,212,224,0.08),transparent_30%),linear-gradient(180deg,#11141a_0%,#07080b_46%,#000000_100%)]" />
        <img
          src="/ghoul-full.png"
          alt=""
          aria-hidden="true"
          className="absolute right-[-8rem] top-0 h-[56rem] max-h-full w-auto opacity-[0.22] grayscale [mask-image:linear-gradient(to_bottom,black_45%,transparent)] md:right-0"
        />
        <motion.div
          className="absolute left-[calc(50%-21rem)] top-[-22rem] h-[42rem] w-[42rem] rounded-full bg-violet-500/20 blur-[120px]"
          animate={{ scale: [1, 1.12, 1], opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute right-0 top-24 h-96 w-96 rounded-full bg-violet-500/12 blur-[120px]"
          animate={{ x: [0, -60, 0], y: [0, 40, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-[-18rem] left-[-8rem] h-[34rem] w-[34rem] rounded-full bg-violet-500/12 blur-[130px]"
          animate={{ x: [0, 70, 0], y: [0, -30, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="absolute inset-0 opacity-[0.055] [background-image:linear-gradient(rgba(255,255,255,.7)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.7)_1px,transparent_1px)] [background-size:56px_56px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.2)_48%,rgba(0,0,0,0.85)_100%)]" />
      </div>

      <div className="mx-auto max-w-7xl">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
          variants={stagger}
          className="mb-8 grid gap-5 lg:grid-cols-[1.15fr_0.85fr] lg:items-end"
        >
          <div>
            <motion.div
              variants={fadeUp}
              className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-white/[0.04] px-4 py-2 text-[10px] font-black uppercase tracking-[0.24em] text-violet-100 shadow-[0_0_40px_rgba(205,212,224,0.08)] backdrop-blur-xl"
            >
              <motion.span
                animate={{ rotate: [0, 18, -12, 0], scale: [1, 1.25, 1] }}
                transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 1 }}
              >
                <Sparkles className="h-3.5 w-3.5 text-violet-300" />
              </motion.span>
              {STAKE_EVENT.title}
            </motion.div>

            <motion.h2
              variants={fadeUp}
              className="max-w-3xl text-4xl font-black uppercase leading-[0.9] tracking-[-0.075em] md:text-6xl lg:text-7xl"
            >
              Make your move
              <motion.span
                className="block bg-[linear-gradient(110deg,#c4b5fd,40%,#ffffff,50%,#8b5cf6,60%,#c4b5fd)] bg-[length:250%_100%] bg-clip-text text-transparent"
                animate={{ backgroundPosition: ["100% 0", "-150% 0"] }}
                transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
              >
                on the leaderboard
              </motion.span>
            </motion.h2>

            <motion.p
              variants={fadeUp}
              className="mt-5 max-w-2xl text-sm font-medium leading-7 text-white/56 md:text-base"
            >
              $10,000 USD split across the top 10 wagerers using code XHARRY on Stake. Track the top wagers, the prize ladder and countdown, and search your name to find your real rank.
            </motion.p>
          </div>

          <motion.div variants={stagger} className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {[
              {
                label: "Total Wagered",
                className: "text-violet-400",
                content: <CountUp value={totalWagered} format={(v) => formatMoney(v)} />,
              },
              {
                label: "Prize Pool",
                className: "text-violet-200",
                content: (
                  <CountUp
                    value={totalPrize}
                    format={(v) => formatMoney(v, activeView === "current" ? "$" : totalPrizeCurrency)}
                  />
                ),
              },
              {
                label: "Players",
                className: "text-white",
                content: selectedLeaderboard.length ? (
                  <CountUp value={selectedLeaderboard.length} format={(v) => String(Math.round(v))} duration={1} />
                ) : (
                  "--"
                ),
              },
            ].map((stat) => (
              <motion.div
                key={stat.label}
                variants={fadeUp}
                whileHover={{ y: -4, scale: 1.02 }}
                className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.045] p-4 shadow-2xl backdrop-blur-2xl transition-colors hover:border-violet-300/30"
              >
                <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/[0.07] to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/38">
                  {stat.label}
                </p>
                <p className={`mt-2 text-2xl font-black tabular-nums ${stat.className}`}>
                  {stat.content}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        <div className="mb-6 grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
          {activeView === "current" && (
            <div className="rounded-[2rem] border border-violet-300/15 bg-black/35 p-4 shadow-[0_28px_100px_rgba(0,0,0,0.45)] ring-1 ring-white/5 backdrop-blur-2xl">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <motion.div
                    className="grid h-10 w-10 place-items-center rounded-2xl bg-violet-500/15 text-violet-200 ring-1 ring-violet-300/20"
                    animate={{ boxShadow: ["0 0 0 0 rgba(167,139,250,0.45)", "0 0 0 10px rgba(167,139,250,0)"] }}
                    transition={{ duration: 1.6, repeat: Infinity }}
                  >
                    <motion.span
                      animate={{ rotate: [0, -12, 12, 0] }}
                      transition={{ duration: 1, repeat: Infinity, repeatDelay: 2 }}
                    >
                      <Timer className="h-5 w-5" />
                    </motion.span>
                  </motion.div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/35">
                      {loading
                        ? "Loading Countdown"
                        : countdown.ended
                        ? "Event Ended"
                        : "Time Remaining"}
                    </p>
                    <p className="text-sm font-bold text-white/80"> 
                      {eventDateDisplay || "Loading event date..."}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {timerItems.map((item, index) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.08, type: "spring", stiffness: 260, damping: 18 }}
                    className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.045] px-2 py-4 text-center"
                  >
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-200/50 to-transparent" />
                    <p className="text-2xl font-black leading-none tabular-nums text-white md:text-3xl">
                      <FlipDigit value={item.value} />
                    </p>
                    <p className="mt-1 text-[8px] font-black uppercase tracking-[0.16em] text-violet-100/50">
                      {item.label}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-[2rem] border border-violet-300/15 bg-black/35 p-4 shadow-[0_28px_100px_rgba(0,0,0,0.45)] ring-1 ring-white/5 backdrop-blur-2xl lg:col-start-2">
            <div className="mb-4 flex rounded-2xl border border-white/10 bg-white/[0.04] p-1.5">
              {(["current", "previous"] as const).map((view) => (
                <button
                  key={view}
                  type="button"
                  onClick={() => setActiveView(view)}
                  className={`relative flex-1 rounded-xl px-4 py-3 text-xs font-black uppercase tracking-[0.14em] transition-colors ${
                    activeView === view ? "text-black" : "text-white/45 hover:text-white"
                  }`}
                >
                  {activeView === view && (
                    <motion.span
                      layoutId="leaderboard-tab-pill"
                      className="absolute inset-0 rounded-xl bg-violet-300 shadow-[0_0_28px_rgba(226,232,240,0.24)]"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative">{view === "current" ? "Current" : "Previous"}</span>
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
              <input
                type="text"
                value={playerSearch}
                onChange={(event) => setPlayerSearch(event.target.value)}
                placeholder="Search player name to show rank..."
                className="w-full rounded-2xl border border-white/10 bg-black/55 py-4 pl-11 pr-4 text-sm font-bold text-white outline-none transition placeholder:text-white/28 focus:border-violet-300/45 focus:ring-2 focus:ring-violet-300/15"
              />
            </div>

            <AnimatePresence initial={false}>
            {normalizedPlayerSearch && (
              <motion.div
                className="mt-4"
                initial={{ opacity: 0, height: 0, y: -8 }}
                animate={{ opacity: 1, height: "auto", y: 0 }}
                exit={{ opacity: 0, height: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                {searchedPlayer ? (
                  <motion.div
                    key={`${searchedPlayer.rank}-${searchedPlayer.player}`}
                    initial={{ scale: 0.96, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 22 }}
                    className={`rounded-2xl border p-4 ${
                      searchedPlayerIsTopVisible
                        ? "border-violet-300/25 bg-violet-500/10"
                        : "border-yellow-300/25 bg-yellow-400/10"
                    }`}
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3">
                        <PlayerAvatar
                          name={searchedPlayer.player || searchedPlayer.name}
                          className="h-12 w-12 rounded-2xl border border-white/10"
                          textClassName="text-xl"
                        />
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-white/40">
                            {searchedPlayerIsTopVisible
                              ? `Visible in top ${TOP_VISIBLE_COUNT}`
                              : `Outside visible top ${TOP_VISIBLE_COUNT}`}
                          </p>
                          <p className="mt-1 text-lg font-black uppercase text-white">
                            {searchedPlayer.player || searchedPlayer.name || "—"}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 sm:min-w-[260px]">
                        <div className="rounded-xl border border-white/10 bg-black/45 p-3 text-center">
                          <p className="text-[8px] font-black uppercase tracking-[0.14em] text-white/35">
                            Rank
                          </p>
                          <p className="mt-1 text-xl font-black text-violet-200">
                            #{searchedPlayer.rank}
                          </p>
                        </div>

                        <div className="rounded-xl border border-white/10 bg-black/45 p-3 text-center">
                          <p className="text-[8px] font-black uppercase tracking-[0.14em] text-white/35">
                            Total Wagered
                          </p>
                          <p className="mt-1 text-xl font-black text-violet-300">
                            {formatMoney(searchedPlayer.wagered)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ x: 0 }}
                    animate={{ x: [0, -6, 6, -4, 4, 0] }}
                    transition={{ duration: 0.4 }}
                    className="rounded-2xl border border-red-300/20 bg-red-500/10 p-4 text-sm font-bold text-red-100"
                  >
                    No player found for "{playerSearch.trim()}" in the {activeView} leaderboard.
                  </motion.div>
                )}
              </motion.div>
            )}
            </AnimatePresence>
          </div>
        </div>



        {activeView === "current" && fetchError && (
          <div className="mb-6 rounded-2xl border border-yellow-300/25 bg-yellow-400/10 p-4 text-sm font-bold text-yellow-100">
            {fetchError}
          </div>
        )}

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
          variants={stagger}
          className="mb-8 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"
        >
          {[
            { label: "1st", amount: "$4,400" },
            { label: "2nd", amount: "$2,200" },
            { label: "3rd", amount: "$1,200" },
            { label: "4th", amount: "$700" },
            { label: "5th", amount: "$500" },
            { label: "6th–10th", amount: "$200 each" },
          ].map((tier, index) => (
            <motion.div
              key={tier.label}
              variants={{
                hidden: { opacity: 0, y: 20, scale: 0.9 },
                show: {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: { type: "spring", stiffness: 260, damping: 20 },
                },
              }}
              whileHover={{ y: -4, scale: 1.05 }}
              className={`relative overflow-hidden rounded-2xl border px-4 py-3 text-center backdrop-blur-xl transition-colors hover:border-violet-300/40 ${
                index === 0
                  ? "border-white/30 bg-white/[0.09]"
                  : "border-white/10 bg-white/[0.04]"
              }`}
            >
              {index === 0 && (
                <motion.div
                  className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  animate={{ left: ["-60%", "160%"] }}
                  transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 1.5, ease: "easeInOut" }}
                />
              )}
              <p className="relative text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                {tier.label}
              </p>
              <p className="relative mt-1 text-lg font-black text-white">{tier.amount}</p>
            </motion.div>
          ))}
        </motion.div>

        {activeView === "current" && (
          <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {STAKE_RAFFLES.map((raffle, index) => {
              const isGrand = raffle.kind === "event";

              return (
                <Tilt key={raffle.title} max={7} className="h-full rounded-[2rem]">
                <motion.article
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.6, delay: index * 0.12, ease: "easeOut" }}
                  className={`relative flex h-full flex-col overflow-hidden rounded-[2rem] border backdrop-blur-2xl transition-colors duration-300 ${
                    isGrand
                      ? "border-violet-300/30 bg-[linear-gradient(180deg,rgba(139,92,246,0.14),rgba(0,0,0,0.35))] shadow-[0_0_80px_rgba(139,92,246,0.16)] hover:border-violet-300/50"
                      : "border-white/10 bg-[linear-gradient(180deg,rgba(16,185,129,0.08),rgba(0,0,0,0.35))] hover:border-emerald-300/30"
                  }`}
                >
                  <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />

                  <header className="relative z-10 flex items-center justify-between gap-3 px-5 pt-5">
                    <span
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] ${
                        isGrand
                          ? "border-violet-300/25 bg-violet-500/10 text-violet-200"
                          : "border-emerald-300/25 bg-emerald-500/10 text-emerald-200"
                      }`}
                    >
                      <Gem className="h-3.5 w-3.5" />
                      {isGrand ? "Wager Event" : "Wager Raffle"}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-white/50">
                      <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                      </span>
                      Live
                    </span>
                  </header>

                  <div className="relative h-[360px] sm:h-[380px]">
                    <MoneyRaffle ticketLabel={raffle.ticketLabel} prize={raffle.prize} badge={raffle.badge} />
                  </div>

                  <div className="relative mt-auto border-t border-white/10 bg-black/35 px-5 py-5">
                    <h3 className="text-lg font-black uppercase tracking-tight text-white md:text-xl">
                      {raffle.title}
                    </h3>
                    <p className="mt-2 flex items-start gap-2 text-sm font-semibold leading-6 text-white/60">
                      <ShieldCheck
                        className={`mt-0.5 h-4 w-4 shrink-0 ${isGrand ? "text-violet-300" : "text-emerald-300"}`}
                      />
                      {raffle.requirement}
                    </p>
                    <a
                      href={LINKS.stakeCom}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`group/cta mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs font-black uppercase tracking-[0.16em] transition sm:w-auto ${
                        isGrand
                          ? "bg-violet-300 text-black hover:bg-white"
                          : "bg-emerald-300 text-black hover:bg-white"
                      }`}
                    >
                      Enter with code XHARRY
                      <ChevronRight className="h-4 w-4 transition-transform group-hover/cta:translate-x-1" />
                    </a>
                  </div>
                </motion.article>
                </Tilt>
              );
            })}
          </div>
        )}

        <div className="mb-8 grid gap-4 lg:grid-cols-3 lg:items-end">
          {top3.map((player) => {
            const visual = getRankVisual(player.rank);
            const isFirst = player.rank === 1;

            return (
              <motion.div
                key={`${activeView}-podium-${player.rank}-${player.player || player.name}`}
                initial={{ opacity: 0, y: 60, scale: 0.9 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                // 3rd, then 2nd, then the champion lands last.
                transition={{
                  type: "spring",
                  stiffness: 140,
                  damping: 16,
                  delay: isFirst ? 0.4 : player.rank === 2 ? 0.2 : 0,
                }}
                className={isFirst ? "lg:order-2" : player.rank === 2 ? "lg:order-1" : "lg:order-3"}
              >
              <div
                className={`group relative overflow-hidden rounded-[2rem] border ${visual.border} bg-black/45 p-5 text-center shadow-[0_28px_90px_rgba(0,0,0,0.46)] ring-1 ring-white/5 backdrop-blur-2xl transition duration-300 hover:-translate-y-2 ${
                  isFirst ? "lg:-translate-y-4 hover:shadow-[0_28px_90px_rgba(250,204,21,0.25)]" : "hover:shadow-[0_28px_90px_rgba(139,92,246,0.22)]"
                }`}
              >
                <motion.div
                  className={`absolute inset-x-0 top-0 h-44 bg-gradient-to-b ${visual.glow}`}
                  animate={{ opacity: [0.6, 1, 0.6] }}
                  transition={{ duration: 3, repeat: Infinity, delay: player.rank * 0.4 }}
                />
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent" />

                <div className={`relative mx-auto mb-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.14em] ${visual.badge}`}>
                  <motion.span
                    className="inline-flex"
                    animate={isFirst ? { y: [0, -3, 0], rotate: [0, -8, 8, 0] } : { y: [0, -2, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  >
                    {visual.icon}
                  </motion.span>
                  #{player.rank} {visual.label}
                </div>

                <div className="relative mx-auto h-24 w-24">
                  {isFirst && (
                    <motion.div
                      className="absolute -inset-1.5 rounded-[2.3rem] bg-[conic-gradient(from_0deg,#fde047,#a78bfa,#fde047,#a78bfa,#fde047)] opacity-70 blur-[2px]"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
                    />
                  )}
                  <motion.div
                    className="relative grid h-24 w-24 place-items-center rounded-[2rem] border border-white/10 bg-[#0b0b12] p-1 shadow-2xl"
                    whileHover={{ rotate: [0, -4, 4, 0], scale: 1.06 }}
                    transition={{ duration: 0.5 }}
                  >
                    <PlayerAvatar
                      name={player.player || player.name}
                      className="h-full w-full rounded-[1.7rem]"
                      textClassName="text-4xl"
                    />
                    <motion.div
                      className="absolute -bottom-2 grid h-8 w-8 place-items-center rounded-full border border-black bg-white text-lg"
                      initial={{ scale: 0, rotate: -180 }}
                      whileInView={{ scale: 1, rotate: 0 }}
                      viewport={{ once: true }}
                      transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.6 + (isFirst ? 0.4 : 0) }}
                    >
                      {visual.medal}
                    </motion.div>
                  </motion.div>
                </div>

                <h3 className={`relative mt-6 truncate text-xl font-black normal-case tracking-tight ${visual.text}`}>
                  {displayForLeaderboard(player.player || player.name)}
                </h3>

                <div className="relative mt-5 grid grid-cols-3 gap-2">
                  <div className="min-w-0 rounded-2xl border border-white/10 bg-black/45 p-2.5 sm:p-3">
                    <p className="text-[8px] font-black uppercase tracking-[0.14em] text-white/35">
                      Wagered
                    </p>
                    <p className="mt-1 truncate text-sm font-black tabular-nums text-violet-300 sm:text-base">
                      <CountUp value={player.wagered} format={(v) => formatMoney(v)} duration={1.8} />
                    </p>
                  </div>

                  <div className="min-w-0 rounded-2xl border border-white/10 bg-black/45 p-2.5 sm:p-3">
                    <p className="text-[8px] font-black uppercase tracking-[0.14em] text-white/35">
                      Prize USD
                    </p>
                    <p className="mt-1 truncate text-sm font-black text-violet-200 sm:text-base">
                      ${convertToUSD(player.prize).toLocaleString(undefined, {
                        maximumFractionDigits: 0,
                      })}
                    </p>
                  </div>

                  <div className="min-w-0 rounded-2xl border border-white/10 bg-black/45 p-2.5 sm:p-3">
                    <p className="text-[8px] font-black uppercase tracking-[0.14em] text-white/35">
                      Prize PHP
                    </p>
                    <p className="mt-1 truncate text-sm font-black text-violet-200 sm:text-base">
                      ₱{convertToPHP(player.prize).toLocaleString(undefined, {
                        maximumFractionDigits: 0,
                      })}
                    </p>
                  </div>
                </div>
              </div>
              </motion.div>
            );
          })}
        </div>

        <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-black/45 shadow-[0_28px_110px_rgba(0,0,0,0.55)] ring-1 ring-white/5 backdrop-blur-2xl">
          <div className="flex flex-col gap-3 border-b border-white/10 bg-white/[0.035] px-5 py-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.2em] text-violet-200">
                {activeView === "current" ? "Current Rankings" : "Previous Rankings"}
              </p>
              <p className="mt-1 text-xs font-semibold text-white/42">
                Showing ranks 4–{TOP_VISIBLE_COUNT} • {activeDateLabel}
                {activeView === "current" && updatedAt && (
                  <> • Updated {new Date(updatedAt).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}</>
                )}
              </p>
            </div>

    
          </div>

          {/* Phones: stacked rows instead of a sideways-scrolling table */}
          <ul className="divide-y divide-white/10 md:hidden">
            {tableData.map((player, rowIndex) => (
              <motion.li
                key={`${activeView}-mobile-${player.rank}-${player.player || player.name}`}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 0.35, delay: rowIndex * 0.04, ease: "easeOut" }}
                className="flex items-center gap-3 px-4 py-3.5"
              >
                <span className="inline-flex h-8 min-w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.055] px-2 text-xs font-black text-white/75">
                  #{player.rank}
                </span>
                <PlayerAvatar
                  name={player.player || player.name}
                  className="h-10 w-10 rounded-2xl border border-white/10"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-black text-white">
                    {displayForLeaderboard(player.player || player.name)}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] font-semibold text-white/40">
                    Wagered <span className="font-black text-violet-300">{formatMoney(player.wagered)}</span>
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-black text-violet-200">
                    ${convertToUSD(player.prize).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </p>
                  <p className="text-[10px] font-semibold text-white/35">
                    ≈ ₱{convertToPHP(player.prize).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </p>
                </div>
              </motion.li>
            ))}
          </ul>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.025] text-[10px] uppercase tracking-[0.18em] text-white/35">
                  <th className="px-5 py-4 text-left">Rank</th>
                  <th className="px-5 py-4 text-left">Player</th>
                  <th className="px-5 py-4 text-left">Wagered</th>
                  <th className="px-5 py-4 text-left">Prize USD</th>
                  <th className="px-5 py-4 text-left">Prize PHP (Approx.)</th>
              
                </tr>
              </thead>

              <tbody className="divide-y divide-white/10">
                {tableData.map((player, rowIndex) => {
                  const visual = getRankVisual(player.rank);

                  return (
                    <motion.tr
                      key={`${activeView}-table-${player.rank}-${player.player || player.name}`}
                      initial={{ opacity: 0, x: -30 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.5 }}
                      transition={{ duration: 0.4, delay: rowIndex * 0.06, ease: "easeOut" }}
                      className="group transition-colors duration-200 hover:bg-violet-500/[0.07]"
                    >
                      <td className="px-5 py-4">
                        <span className={`inline-flex min-w-14 items-center justify-center rounded-full px-3 py-1.5 text-xs font-black ${player.rank <= 3 ? visual.badge : "border border-white/10 bg-white/[0.055] text-white/75"}`}>
                          #{player.rank}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
                            <PlayerAvatar
                              name={player.player || player.name}
                              className="h-10 w-10 rounded-2xl border border-white/10"
                            />
                          </div>
                          <div>
                            <p className="max-w-[240px] truncate font-black normal-case text-white">
                              {displayForLeaderboard(player.player || player.name || "—")}
                            </p>
                            <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white/30">
                              {player.rank <= 3 ? visual.label : "Ranked Player"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 font-black text-violet-300">
                        {formatMoney(player.wagered)}
                      </td>

                      <td className="px-5 py-4 font-black text-violet-200">
                        ${convertToUSD(player.prize).toLocaleString(undefined, {
                          maximumFractionDigits: 0,
                        })}
                      </td>

                      <td className="px-5 py-4 font-black text-violet-200">
                        ₱{convertToPHP(player.prize).toLocaleString(undefined, {
                          maximumFractionDigits: 0,
                        })}
                      </td>


                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <p className="mx-auto mt-6 max-w-2xl text-center text-xs font-medium text-white/48 md:text-sm">
          Your next big win starts here. Enter code{" "}
          <a
            href={LINKS.stakeCom}
            target="_blank"
            rel="noopener noreferrer"
            className="font-black text-violet-300 hover:text-white"
          >
            XHARRY
          </a>{" "}
          on <span className="font-black text-violet-200">Stake</span>.
        </p>
      </div>
    </section>
  );
}
