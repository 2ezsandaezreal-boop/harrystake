import { useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { Magnetic, SplitText, Tilt, fadeUp, popIn, staggerContainer } from "@/components/ScrollEffects";
import { usePageReady } from "@/hooks/use-page-ready";
import { Button } from "@/components/ui/button";
import banner from "@/assets/banner.avif";
import stakeLogo from "@/assets/stakeLogo.svg";
import { BRAND, LINKS } from "@/lib/brand";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faCheck,
  faCopy,
  faGift,
  faTrophy,
} from "@fortawesome/free-solid-svg-icons";

const perks = [
  {
    icon: faGift,
    eyebrow: "Exclusive bonus",
    title: "200% Welcome Bonus",
    body: `Sign up with code ${BRAND.code} and claim your Stake welcome bonus.`,
  },
  {
    icon: faTrophy,
    eyebrow: "Leaderboard event",
    title: "$10K Monthly Leaderboard",
    body: `Wager under ${BRAND.code}, climb the rankings and win a share of $10,000 USD every month.`,
  },
];

const HeroSection = () => {
  const [copied, setCopied] = useState(false);
  const ready = usePageReady();
  const stage = ready ? "show" : "hidden";
  const reduceMotion = useReducedMotion();

  // Cursor position across the hero, -0.5..0.5 on each axis, drives the logo tilt and background drift.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 70, damping: 18 });
  const smy = useSpring(my, { stiffness: 70, damping: 18 });
  const logoRotateY = useTransform(smx, [-0.5, 0.5], [-14, 14]);
  const logoRotateX = useTransform(smy, [-0.5, 0.5], [14, -14]);
  const blobX = useTransform(smx, [-0.5, 0.5], [-60, 60]);
  const blobY = useTransform(smy, [-0.5, 0.5], [-40, 40]);
  const blobX2 = useTransform(smx, [-0.5, 0.5], [50, -50]);
  const blobY2 = useTransform(smy, [-0.5, 0.5], [35, -35]);

  const openLink = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(BRAND.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      openLink(LINKS.stakeGames);
    }
  };

  const scrollToLeaderboard = () => {
    const el = document.getElementById("leaderboards");
    if (el) el.scrollIntoView({ behavior: "smooth" });
    else window.location.hash = "#leaderboards";
  };

  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center overflow-hidden bg-[#050608] px-4 pb-16 pt-28 text-white"
      onPointerMove={(e) => {
        if (reduceMotion || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
    >
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-40 grayscale"
        style={{ backgroundImage: `url(${banner})` }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,5,6,0.55)_0%,rgba(7,5,6,0.85)_60%,#050608_100%)]" />
      <motion.div style={{ x: blobX, y: blobY }} className="absolute -left-40 top-1/4 h-[32rem] w-[32rem] rounded-full bg-crimson-600/25 blur-[140px]" />
      <motion.div style={{ x: blobX2, y: blobY2 }} className="absolute -right-32 bottom-0 h-[24rem] w-[24rem] rounded-full bg-amber-500/10 blur-[120px]" />
      <div className="absolute inset-0 opacity-[0.04] [background-image:linear-gradient(rgba(255,255,255,.7)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.7)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />

      {/* Giant watermark */}
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 select-none whitespace-nowrap font-display text-[22vw] font-bold leading-none tracking-tighter text-white/[0.025]"
      >
        {BRAND.name}
      </span>

      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        {/* Copy */}
        <motion.div
          className="text-center lg:text-left"
          variants={staggerContainer(0.1, 0.15)}
          initial="hidden"
          animate={stage}
        >
          <motion.div
            variants={fadeUp}
            className="relative inline-flex items-center gap-2.5 overflow-hidden rounded-full border border-sky-300/30 bg-sky-400/[0.08] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/80 shadow-[0_0_30px_-6px_rgba(56,189,248,0.55)] backdrop-blur">
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent"
              style={{ skewX: -20 }}
              animate={{ x: ["0%", "500%"] }}
              transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 3, ease: "easeInOut" }}
            />
            <span className="relative flex h-2 w-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-sky-300/70" />
              <span className="relative h-2 w-2 rounded-full bg-sky-300" />
            </span>
            Official
            <img src={stakeLogo} alt="Stake" className="relative h-4 w-auto" />
            Partner
          </motion.div>

          {/* Monthly prize pool */}
          <motion.button
            variants={popIn}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={scrollToLeaderboard}
            className="group mx-auto mt-5 flex w-fit items-center gap-4 rounded-2xl border border-amber-400/30 bg-gradient-to-r from-amber-500/15 via-crimson-500/10 to-transparent px-5 py-3 text-left shadow-[0_0_40px_-10px_rgba(251,191,36,0.45)] backdrop-blur transition hover:border-amber-300/60 lg:mx-0"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-lg text-amber-300">
              <FontAwesomeIcon icon={faTrophy} />
            </span>
            <span className="leading-tight">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-200/70">
                Monthly Leaderboard
              </span>
              <span className="font-display text-2xl font-bold tracking-wide text-white sm:text-3xl">
                $10,000{" "}
                <span className="bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent">
                  USD
                </span>
              </span>
            </span>
            <FontAwesomeIcon
              icon={faArrowRight}
              className="text-sm text-amber-200/70 transition-transform group-hover:translate-x-1"
            />
          </motion.button>

          <motion.h1
            variants={staggerContainer(0.07)}
            className="mt-6 text-5xl font-bold uppercase leading-[0.95] [perspective:800px] sm:text-6xl md:text-7xl"
          >
            <span className="block">
              <SplitText text="Play bold." />
            </span>
            <span className="block">
              <SplitText
                text={`Win with ${BRAND.name}.`}
                className="bg-gradient-to-r from-crimson-400 via-crimson-500 to-amber-400 bg-clip-text text-transparent"
              />
            </span>
          </motion.h1>

          <motion.p variants={fadeUp} className="mx-auto mt-6 max-w-xl text-base text-white/65 md:text-lg lg:mx-0">
            Join{" "}
            <span className="relative inline-block font-black text-white">
              Stake
              <motion.span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-0.5 h-[3px] origin-left rounded-full bg-gradient-to-r from-sky-300 via-white to-violet-400 shadow-[0_0_10px_rgba(56,189,248,0.8)]"
                initial={{ scaleX: 0 }}
                animate={ready ? { scaleX: 1 } : undefined}
                transition={{ delay: 1.1, duration: 0.6, ease: "easeOut" }}
              />
            </span>{" "}
            with code{" "}
            <span className="font-bold text-white">{BRAND.code}</span>, unlock
            your welcome bonus and compete for a share of the $10K USD monthly
            leaderboard.
          </motion.p>

          {/* Code + CTA */}
          <motion.div variants={fadeUp} className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start sm:justify-center">
            <Magnetic>
            <Button
              size="lg"
              onClick={() => openLink(LINKS.stakeAc)}
              className="group relative h-14 overflow-hidden rounded-xl bg-crimson-100 px-8 text-base font-bold uppercase tracking-wide text-black shadow-[0_10px_40px_-8px_rgba(205,212,224,0.7)] transition hover:bg-white"
            >
              <motion.span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 bg-gradient-to-r from-transparent via-white/80 to-transparent"
                style={{ skewX: -20 }}
                animate={{ x: ["0%", "450%"] }}
                transition={{ duration: 1.3, repeat: Infinity, repeatDelay: 2.5, ease: "easeInOut" }}
              />
              Join Stake Now
              <FontAwesomeIcon
                icon={faArrowRight}
                className="ml-1 transition-transform group-hover:translate-x-1"
              />
            </Button>
            </Magnetic>

            <Magnetic strength={0.2}>
            <motion.button
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={copyCode}
              className="group flex h-14 items-center gap-4 rounded-xl border border-dashed border-white/25 bg-white/[0.04] pl-5 pr-2 backdrop-blur transition hover:border-crimson-400/70"
              aria-label={`Copy code ${BRAND.code}`}
            >
              <span className="text-left leading-tight">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60">
                  Promo code
                </span>
                <span className="font-display text-lg font-bold tracking-[0.12em]">
                  {BRAND.code}
                </span>
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-sm transition group-hover:bg-crimson-500">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={copied ? "check" : "copy"}
                    initial={{ scale: 0, rotate: -90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: 90 }}
                    transition={{ duration: 0.18 }}
                  >
                    <FontAwesomeIcon icon={copied ? faCheck : faCopy} />
                  </motion.span>
                </AnimatePresence>
              </span>
            </motion.button>
            </Magnetic>
          </motion.div>

          <p
            className={`mt-3 text-xs font-medium text-amber-300 transition-opacity ${
              copied ? "opacity-100" : "opacity-0"
            }`}
            aria-live="polite"
          >
            Code copied — paste it when you register.
          </p>

          {/* Perks */}
          <motion.div
            variants={staggerContainer(0.12)}
            className="mt-6 grid gap-3 text-left sm:grid-cols-2"
          >
            {perks.map((perk) => (
              <motion.div key={perk.title} variants={fadeUp}>
              <Tilt
                max={8}
                className="h-full rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur transition-colors hover:border-crimson-500/40 hover:bg-white/[0.05]"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-crimson-500/15 text-crimson-400">
                    <FontAwesomeIcon icon={perk.icon} />
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/60">
                    {perk.eyebrow}
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-bold">{perk.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-white/65">
                  {perk.body}
                </p>
              </Tilt>
              </motion.div>
            ))}
          </motion.div>

          <motion.button
            variants={fadeUp}
            type="button"
            onClick={scrollToLeaderboard}
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white/60 transition hover:text-white"
          >
            View the leaderboard
            <FontAwesomeIcon icon={faArrowRight} className="text-xs" />
          </motion.button>
        </motion.div>

        {/* Visual */}
        <motion.div
          className="relative mx-auto flex w-full max-w-md flex-col items-center"
          initial={{ opacity: 0, scale: 0.8, rotate: -8 }}
          animate={ready ? { opacity: 1, scale: 1, rotate: 0 } : undefined}
          transition={{ type: "spring", stiffness: 120, damping: 16, delay: 0.3 }}
        >
          <motion.div
            className="relative aspect-square w-full"
            style={{ rotateX: logoRotateX, rotateY: logoRotateY, transformPerspective: 1000 }}
          >
            <div className="absolute inset-[8%] rounded-full border border-white/10" />
            <motion.div
              aria-hidden="true"
              className="absolute inset-[3%] z-20"
              animate={{ rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            >
              <span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_18px_6px_rgba(167,139,250,0.85)]" />
            </motion.div>
            <div className="absolute inset-[3%] rounded-full border border-dashed border-crimson-300/30 [animation:spin_40s_linear_infinite]" />
            <div className="absolute inset-[20%] rounded-full bg-crimson-600/30 blur-3xl" />
            <motion.img
              animate={{ y: [0, -14, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              src="/ghoul-logo.png"
              alt={`${BRAND.name} logo`}
              className="absolute inset-[12%] z-10 h-[76%] w-[76%] rounded-full object-cover ring-1 ring-white/15 drop-shadow-[0_20px_60px_rgba(205,212,224,0.35)]"
            />
          </motion.div>

          <motion.a
            href={LINKS.stakeAc}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Play on Stake"
            initial={{ opacity: 0, y: 20 }}
            animate={ready ? { opacity: 1, y: 0, boxShadow: ["0 0 30px -8px rgba(56,189,248,0.4)", "0 0 55px -4px rgba(56,189,248,0.75)", "0 0 30px -8px rgba(56,189,248,0.4)"] } : undefined}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.97 }}
            transition={{
              delay: 0.7,
              type: "spring",
              stiffness: 200,
              damping: 20,
              boxShadow: { duration: 2.4, repeat: Infinity, ease: "easeInOut" },
            }}
            className="relative z-20 -mt-6 overflow-hidden rounded-2xl p-[1.5px]"
          >
            {/* Light running around the border */}
            <motion.span
              aria-hidden="true"
              className="absolute -inset-[150%] bg-[conic-gradient(from_0deg,transparent_0%,#38bdf8_10%,#ffffff_15%,transparent_25%,transparent_50%,#a78bfa_60%,transparent_75%)]"
              animate={{ rotate: 360 }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            />
            <span className="relative flex items-center gap-4 rounded-[calc(1rem-1.5px)] bg-[#06090f]/95 px-6 py-3.5 backdrop-blur-xl">
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-sky-200/70">
                Playing on
              </span>
              <img src={stakeLogo} alt="Stake" className="h-8 w-auto drop-shadow-[0_0_14px_rgba(56,189,248,0.55)] sm:h-9" />
              <FontAwesomeIcon icon={faArrowRight} className="text-xs text-sky-200/70" />
            </span>
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
