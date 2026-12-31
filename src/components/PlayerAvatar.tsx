import { useId } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

// Same name always gives the same number, so each player keeps their chip between visits.
const hashName = (name: string) => {
  let h = 2166136261;
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 16777619) >>> 0;
  return h;
};

const CHIP_COLORS = ["#dc2626", "#2563eb", "#16a34a", "#18181b", "#7c3aed", "#d97706", "#db2777", "#0891b2"];
const SYMBOLS = ["spade", "heart", "diamond", "club", "seven", "dice", "crown", "controller"] as const;
type ChipSymbolName = (typeof SYMBOLS)[number];

const RED = "#dc2626";
const INK = "#111114";

// Each symbol is drawn around the chip's centre (32, 32) and gets its own idle motion.
const ChipSymbol = ({ symbol, gold }: { symbol: ChipSymbolName; gold: string }) => {
  switch (symbol) {
    case "heart":
      return (
        <motion.path
          d="M32 42 C22 35 22 26 27 25 C30 24.5 31.5 26.5 32 28 C32.5 26.5 34 24.5 37 25 C42 26 42 35 32 42 Z"
          fill={RED}
          animate={{ scale: [1, 1.15, 1, 1.1, 1] }}
          transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 0.6 }}
        />
      );
    case "diamond":
      return (
        <motion.g animate={{ scaleX: [1, 0.15, 1] }} transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 1.2 }}>
          <path d="M32 21 L40 32 L32 43 L24 32 Z" fill={RED} />
          <path d="M32 21 L35 32 L32 43 L29 32 Z" fill="#fff" opacity="0.25" />
        </motion.g>
      );
    case "spade":
      return (
        <motion.path
          d="M32 21 C38 27 43 30 41 35 C39.5 38.5 35 38 33.5 35.5 C34 38.5 35 40.5 37 42 L27 42 C29 40.5 30 38.5 30.5 35.5 C29 38 24.5 38.5 23 35 C21 30 26 27 32 21 Z"
          fill={INK}
          animate={{ y: [0, -1.5, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
      );
    case "club":
      return (
        <motion.g fill={INK} animate={{ rotate: [0, -8, 8, 0] }} transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 1 }}>
          <circle cx="32" cy="26.5" r="4.6" />
          <circle cx="26.8" cy="33" r="4.6" />
          <circle cx="37.2" cy="33" r="4.6" />
          <path d="M30.8 32 L29 42 L35 42 L33.2 32 Z" />
        </motion.g>
      );
    case "seven":
      return (
        <motion.text
          x="32"
          y="40.5"
          textAnchor="middle"
          fontSize="23"
          fontWeight="900"
          fontFamily="Impact, 'Arial Black', sans-serif"
          fill={gold}
          stroke="#7a3b00"
          strokeWidth="1"
          animate={{ scale: [1, 1.12, 1] }}
          transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 1.4 }}
        >
          7
        </motion.text>
      );
    case "dice":
      return (
        <motion.g animate={{ rotate: [0, 0, 90, 90, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "backOut" }}>
          <rect x="23" y="23" width="18" height="18" rx="4" fill={RED} />
          <circle cx="27.5" cy="27.5" r="1.9" fill="#fff" />
          <circle cx="32" cy="32" r="1.9" fill="#fff" />
          <circle cx="36.5" cy="36.5" r="1.9" fill="#fff" />
        </motion.g>
      );
    case "crown":
      return (
        <motion.g animate={{ y: [0, -1.5, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}>
          <path d="M22 38 L22 26 L27 31 L32 23 L37 31 L42 26 L42 38 Z" fill={gold} stroke="#7a3b00" strokeWidth="0.8" />
          <rect x="22" y="38" width="20" height="3.5" rx="1" fill={gold} stroke="#7a3b00" strokeWidth="0.8" />
          <circle cx="32" cy="34" r="1.6" fill={RED} />
        </motion.g>
      );
    case "controller":
      return (
        <motion.g animate={{ rotate: [0, -6, 6, 0] }} transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 2 }}>
          <path d="M25 26 H39 A6.5 6.5 0 0 1 45.5 32.5 V34.5 A4 4 0 0 1 38.5 37 L36.5 35 H27.5 L25.5 37 A4 4 0 0 1 18.5 34.5 V32.5 A6.5 6.5 0 0 1 25 26 Z" fill={INK} />
          <rect x="23" y="30.5" width="6" height="2" rx="0.6" fill="#fff" />
          <rect x="25" y="28.5" width="2" height="6" rx="0.6" fill="#fff" />
          <motion.circle cx="38" cy="29.8" r="1.3" fill="#22d3ee" animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1, repeat: Infinity }} />
          <motion.circle cx="40.8" cy="32.6" r="1.3" fill="#f472b6" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity }} />
        </motion.g>
      );
  }
};

type PlayerAvatarProps = {
  name?: string;
  className?: string;
  textClassName?: string;
};

// Generated casino-chip avatar: chip colour and centre symbol (card suit, lucky 7, dice, crown, controller)
// are picked from the player's name. The chip edge spins, the symbol has its own motion and a sparkle twinkles.
const PlayerAvatar = ({ name, className, textClassName = "text-base" }: PlayerAvatarProps) => {
  const gradientId = `gold${useId().replace(/:/g, "")}`;
  const known = Boolean(name?.match(/[a-z0-9]/i));
  const seed = hashName(name || "");
  const chip = known ? CHIP_COLORS[seed % CHIP_COLORS.length] : "#3a3a48";
  const symbol = SYMBOLS[(seed >>> 5) % SYMBOLS.length];
  const spin = (seed >>> 9) % 2 ? 360 : -360;
  const sparkleDelay = (seed >>> 12) % 3;

  return (
    <motion.div
      role="img"
      aria-label={name || "Player"}
      className={cn("relative isolate grid shrink-0 place-items-center overflow-hidden bg-[#0b0b12]", className)}
      style={{ background: `radial-gradient(circle at 50% 40%, ${chip}55, #0b0b12 75%)` }}
      initial={{ scale: 0.6, opacity: 0, rotate: -90 }}
      whileInView={{ scale: 1, opacity: 1, rotate: 0 }}
      viewport={{ once: true }}
      whileHover={{ scale: 1.1 }}
      transition={{ type: "spring", stiffness: 220, damping: 15 }}
    >
      <svg aria-hidden="true" viewBox="0 0 64 64" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff3b0" />
            <stop offset="50%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
        </defs>

        {/* Chip body with its striped edge, spinning */}
        <motion.g
          animate={{ rotate: spin }}
          transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
        >
          <circle cx="32" cy="32" r="27" fill={chip} />
          <circle cx="32" cy="32" r="24.5" fill="none" stroke="#fff" strokeWidth="5" strokeDasharray="9.62 9.62" opacity={known ? 0.95 : 0.25} />
          <circle cx="32" cy="32" r="27" fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth="1" />
          <circle cx="32" cy="32" r="18.5" fill="none" stroke="#fff" strokeWidth="0.8" strokeDasharray="2 2" opacity="0.6" />
        </motion.g>

        {/* Centre inlay */}
        <circle cx="32" cy="32" r="16.5" fill={known ? "#f8f4ea" : "#24242e"} />
        <circle cx="32" cy="32" r="16.5" fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth="1" />
        {known && <ChipSymbol symbol={symbol} gold={`url(#${gradientId})`} />}

        {/* Sparkle */}
        {known && (
          <motion.path
            d="M50 10 L51.4 13.6 L55 15 L51.4 16.4 L50 20 L48.6 16.4 L45 15 L48.6 13.6 Z"
            fill="#fff"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 1, 0], opacity: [0, 1, 0], rotate: [0, 90] }}
            transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 2 + sparkleDelay, delay: sparkleDelay }}
          />
        )}
      </svg>

      {!known && (
        <span aria-hidden="true" className={cn("relative font-black leading-none text-white/50", textClassName)}>
          ?
        </span>
      )}
    </motion.div>
  );
};

export default PlayerAvatar;
