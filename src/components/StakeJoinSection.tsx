import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Dices, ExternalLink, Gamepad2, Gift, Trophy, Tv, UserPlus, Zap } from "lucide-react";
import { Magnetic, Stagger, StaggerItem, Tilt, fadeUp, popIn } from "@/components/ScrollEffects";
import stakeLogo from "@/assets/stakeLogo.svg";
import { BRAND, LINKS } from "@/lib/brand";

// Stake-style palette: deep slate navy panels with a bright blue accent.
const STAKE = {
  panel: "bg-[#1a2c38]",
  panelDeep: "bg-[#0f212e]",
  border: "border-[#2f4553]",
  muted: "text-[#b1bad3]",
};

const steps = [
  {
    icon: UserPlus,
    title: "Open Stake",
    body: "Pick any mirror below and start a new account.",
  },
  {
    icon: Gift,
    title: `Enter code ${BRAND.code}`,
    body: "Type the code in the offer field when you register to get the welcome bonus.",
  },
  {
    icon: Trophy,
    title: "Wager and climb",
    body: "Every bet under the code counts toward the leaderboard, raffles and tier rewards.",
  },
];

const mirrors = [
  { label: "stake.ac", href: LINKS.stakeAc, tag: "Recommended" },
  { label: "stake.games", href: LINKS.stakeGames, tag: "Mirror" },
  { label: "stake.com", href: LINKS.stakeCom, tag: "Main" },
];

const categories = [
  { icon: Zap, title: "Originals", body: "Crash, Plinko, Mines, Dice", glow: "from-[#1475e1]/40" },
  { icon: Dices, title: "Slots", body: "Thousands of titles and buy bonuses", glow: "from-violet-500/40" },
  { icon: Tv, title: "Live Casino", body: "Blackjack, roulette and game shows", glow: "from-emerald-500/40" },
  { icon: Gamepad2, title: "Sports & Esports", body: "Dota 2, basketball, football and more", glow: "from-amber-500/40" },
];

const StakeJoinSection = () => {
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(BRAND.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.open(LINKS.stakeAc, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <section id="join-stake" className="relative overflow-hidden px-4 py-16 text-white sm:px-8 lg:px-12">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(20,117,225,0.18),transparent_40%),radial-gradient(circle_at_85%_80%,rgba(20,117,225,0.12),transparent_40%)]" />

      <div className="relative mx-auto max-w-6xl">
        {/* Heading */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.5 }}
          className="mb-12 flex flex-col items-center text-center"
        >
          <div className={`mb-5 flex items-center gap-3 rounded-full border ${STAKE.border} ${STAKE.panelDeep} px-5 py-2`}>
            <img src={stakeLogo} alt="Stake" className="h-5 w-auto" />
            <span className={`text-[10px] font-semibold uppercase tracking-[0.25em] ${STAKE.muted}`}>x {BRAND.name}</span>
          </div>
          <h2 className="text-4xl font-black uppercase italic leading-[0.95] tracking-tight sm:text-6xl">
            <span className="block">Join Stake</span>
            <span className="block bg-gradient-to-b from-sky-200 via-[#3b9cff] to-[#1475e1] bg-clip-text text-transparent">
              In 3 Steps
            </span>
          </h2>
        </motion.div>

        {/* Steps */}
        <Stagger className="grid gap-5 md:grid-cols-3">
          {steps.map((step, i) => (
            <StaggerItem key={step.title}>
              <Tilt max={6} className={`relative h-full overflow-hidden rounded-2xl border ${STAKE.border} ${STAKE.panel} p-6`}>
                <span className="pointer-events-none absolute -right-2 -top-6 select-none text-8xl font-black text-white/[0.04]">
                  {i + 1}
                </span>
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1475e1] shadow-[0_8px_24px_-6px_rgba(20,117,225,0.8)]">
                  <step.icon className="h-6 w-6" />
                </span>
                <p className={`mt-5 text-[10px] font-semibold uppercase tracking-[0.22em] ${STAKE.muted}`}>Step {i + 1}</p>
                <h3 className="mt-1 text-xl font-bold">{step.title}</h3>
                <p className={`mt-2 text-sm leading-relaxed ${STAKE.muted}`}>{step.body}</p>
              </Tilt>
            </StaggerItem>
          ))}
        </Stagger>

        {/* Code + mirrors */}
        <div className="mt-8 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <motion.div
            variants={popIn}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.5 }}
            className={`flex flex-col items-center justify-center rounded-2xl border ${STAKE.border} ${STAKE.panelDeep} p-6 text-center`}
          >
            <p className={`text-[10px] font-semibold uppercase tracking-[0.25em] ${STAKE.muted}`}>Your offer code</p>
            <Magnetic strength={0.2}>
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={copyCode}
                aria-label={`Copy code ${BRAND.code}`}
                className="mt-3 flex items-center gap-4 rounded-xl border-2 border-dashed border-[#1475e1]/60 bg-[#1475e1]/10 py-3 pl-6 pr-3 transition hover:border-[#3b9cff]"
              >
                <span className="font-display text-3xl font-black tracking-[0.15em]">{BRAND.code}</span>
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1475e1]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={copied ? "check" : "copy"}
                      initial={{ scale: 0, rotate: -90 }}
                      animate={{ scale: 1, rotate: 0 }}
                      exit={{ scale: 0, rotate: 90 }}
                      transition={{ duration: 0.18 }}
                    >
                      {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </motion.button>
            </Magnetic>
            <p className={`mt-3 h-4 text-xs font-medium text-sky-300 transition-opacity ${copied ? "opacity-100" : "opacity-0"}`} aria-live="polite">
              Code copied — paste it when you register.
            </p>
          </motion.div>

          <Stagger className="grid gap-3" delay={0.1}>
            {mirrors.map((mirror) => (
              <StaggerItem key={mirror.label}>
                <a
                  href={mirror.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group flex items-center justify-between gap-4 rounded-xl border ${STAKE.border} ${STAKE.panel} px-5 py-4 transition hover:border-[#1475e1] hover:bg-[#213743]`}
                >
                  <span className="flex items-center gap-3">
                    <img src={stakeLogo} alt="" className="h-5 w-auto opacity-90" />
                    <span className="font-bold">{mirror.label}</span>
                  </span>
                  <span className="flex items-center gap-3">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                        mirror.tag === "Recommended" ? "bg-[#1475e1] text-white" : `bg-[#2f4553] ${STAKE.muted}`
                      }`}
                    >
                      {mirror.tag}
                    </span>
                    <ExternalLink className={`h-4 w-4 ${STAKE.muted} transition group-hover:translate-x-0.5 group-hover:text-white`} />
                  </span>
                </a>
              </StaggerItem>
            ))}
          </Stagger>
        </div>

        {/* Game categories */}
        <Stagger className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4" delay={0.1}>
          {categories.map((cat) => (
            <StaggerItem key={cat.title}>
              <Tilt max={8} className={`relative h-full overflow-hidden rounded-2xl border ${STAKE.border} ${STAKE.panel} p-5`}>
                <div className={`pointer-events-none absolute -top-10 left-1/2 h-24 w-24 -translate-x-1/2 rounded-full bg-gradient-to-b ${cat.glow} to-transparent blur-2xl`} />
                <cat.icon className="relative h-7 w-7 text-white" />
                <h3 className="relative mt-3 font-bold">{cat.title}</h3>
                <p className={`relative mt-1 text-xs leading-relaxed ${STAKE.muted}`}>{cat.body}</p>
              </Tilt>
            </StaggerItem>
          ))}
        </Stagger>

        <p className={`mt-8 text-center text-xs ${STAKE.muted}`}>18+ only. Gamble responsibly — set limits and play for fun.</p>
      </div>
    </section>
  );
};

export default StakeJoinSection;
