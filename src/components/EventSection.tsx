import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { ChevronLeft, ChevronRight, Check, Copy } from "lucide-react";
import { BRAND, LINKS } from "@/lib/brand";

const EVENTS_PER_PAGE = 3;

// Hardcoded permanent event (not stored in Supabase).
const VIP_CHALLENGE = {
  title: "New Player VIP Challenge",
  subtitle: "Want to reach Platinum I in less than 30 days?",
  total: "80K",
  milestones: [
    { icon: "🥇", label: "Gold milestone reward", amount: "5K" },
    { icon: "💎", label: "Platinum I milestone reward", amount: "15K" },
    { icon: "🎁", label: "Reach Platinum I within 30 days", amount: "60K" },
  ],
  steps: [
    `Use code ${BRAND.code}`,
    "Create an eligible new account",
    "Reach Platinum I within 30 days",
    "Claim your rewards, subject to the event rules",
  ],
  tip: `After creating and verifying your new Stake account under code ${BRAND.code}, message Live Support to ask about the 200% Welcome Bonus, if you're eligible. It may help you get started on your VIP journey!`,
  link: LINKS.stakeCom,
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const VipChallengeCard = () => {
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(BRAND.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable; ignore.
    }
  };

  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      variants={stagger}
      className="relative mx-auto mb-8 max-w-7xl"
    >
      {/* Rotating glow border */}
      <div className="pointer-events-none absolute -inset-px overflow-hidden rounded-[2rem]">
        <motion.div
          className="absolute left-1/2 top-1/2 h-[200%] w-[200%] -translate-x-1/2 -translate-y-1/2 bg-[conic-gradient(from_0deg,transparent_0deg,rgba(196,181,253,0.7)_60deg,transparent_120deg,transparent_360deg)]"
          animate={{ rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        />
      </div>

      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0B0B14] via-[#140f24] to-[#09090F] p-6 shadow-[0_30px_80px_rgba(0,0,0,0.75)] md:p-8">
        {/* Floating ambient orbs */}
        <motion.div
          className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl"
          animate={{ x: [0, 40, 0], y: [0, 30, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-fuchsia-500/15 blur-3xl"
          animate={{ x: [0, -40, 0], y: [0, -25, 0] }}
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
        />

        <div className="relative grid gap-6 lg:grid-cols-[1.15fr_1fr]">
          {/* Left: headline + milestones */}
          <div>
            <motion.div variants={fadeUp} className="mb-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-emerald-300">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                ♾️ Permanent Event — Join Anytime
              </span>
              <span className="rounded-full border border-violet-300/25 bg-violet-400/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-violet-200">
                🏆 Featured
              </span>
            </motion.div>

            <motion.h3
              variants={fadeUp}
              className="text-3xl font-black uppercase leading-[0.95] tracking-[-0.04em] text-white md:text-5xl"
            >
              {VIP_CHALLENGE.title}
            </motion.h3>

            <motion.p variants={fadeUp} className="mt-2 text-sm font-semibold text-violet-200/80 md:text-base">
              {VIP_CHALLENGE.subtitle} 💎
            </motion.p>

            <motion.div variants={fadeUp} className="mt-5 flex items-end gap-3">
              <motion.span
                className="bg-[linear-gradient(110deg,#c4b5fd,45%,#ffffff,55%,#a78bfa)] bg-[length:200%_100%] bg-clip-text text-6xl font-black tracking-[-0.05em] text-transparent md:text-7xl"
                animate={{ backgroundPosition: ["200% 0", "-200% 0"] }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              >
                {VIP_CHALLENGE.total}
              </motion.span>
              <span className="mb-2 text-xs font-black uppercase tracking-[0.2em] text-white/50">
                🔥 Total Rewards
              </span>
            </motion.div>

            <motion.ul variants={stagger} className="mt-5 space-y-2.5">
              {VIP_CHALLENGE.milestones.map((m, idx) => (
                <motion.li
                  key={m.label}
                  variants={fadeUp}
                  whileHover={{ x: 6, scale: 1.01 }}
                  className="group relative flex items-center justify-between gap-3 overflow-hidden rounded-2xl border border-white/10 bg-black/40 px-4 py-3 transition-colors hover:border-violet-300/40"
                >
                  {/* Progress fill that grows in as each tier is revealed */}
                  <motion.div
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-violet-500/20 to-transparent"
                    initial={{ width: 0 }}
                    whileInView={{ width: `${((idx + 1) / VIP_CHALLENGE.milestones.length) * 100}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, delay: 0.3 + idx * 0.25, ease: "easeOut" }}
                  />
                  <span className="relative flex items-center gap-3">
                    <motion.span
                      className="text-2xl"
                      animate={{ y: [0, -3, 0] }}
                      transition={{ duration: 2, repeat: Infinity, delay: idx * 0.3 }}
                    >
                      {m.icon}
                    </motion.span>
                    <span className="text-sm font-bold text-white/80">{m.label}</span>
                  </span>
                  <span className="relative shrink-0 text-lg font-black text-violet-200">{m.amount}</span>
                </motion.li>
              ))}
            </motion.ul>
          </div>

          {/* Right: how to join + tip + CTA */}
          <div className="flex flex-col gap-4">
            <motion.div variants={fadeUp} className="rounded-3xl border border-white/10 bg-white/[0.04] p-5">
              <p className="mb-3 text-[11px] font-black uppercase tracking-[0.2em] text-violet-300">
                How to join
              </p>
              <motion.ol variants={stagger} className="space-y-2">
                {VIP_CHALLENGE.steps.map((step, idx) => (
                  <motion.li key={step} variants={fadeUp} className="flex items-start gap-3 text-sm text-white/80">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-200 to-white text-[11px] font-black text-black">
                      {idx + 1}
                    </span>
                    <span className="pt-0.5">{step}</span>
                  </motion.li>
                ))}
              </motion.ol>
            </motion.div>

            <motion.div
              variants={fadeUp}
              className="rounded-3xl border border-amber-300/20 bg-amber-400/[0.06] p-4 text-xs leading-relaxed text-amber-100/80"
            >
              <span className="font-black uppercase tracking-wider text-amber-200">💡 Tip for new players: </span>
              {VIP_CHALLENGE.tip}
            </motion.div>

            <motion.div variants={fadeUp} className="mt-auto grid grid-cols-[auto_1fr] gap-3">
              <motion.button
                type="button"
                onClick={copyCode}
                whileTap={{ scale: 0.94 }}
                className="flex h-12 items-center gap-2 rounded-xl border border-violet-300/30 bg-black/50 px-4 text-sm font-black tracking-wider text-violet-100 transition-colors hover:border-violet-300/60"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={copied ? "copied" : "copy"}
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.6 }}
                    transition={{ duration: 0.15 }}
                  >
                    {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
                  </motion.span>
                </AnimatePresence>
                {copied ? "COPIED" : BRAND.code}
              </motion.button>

              <a href={VIP_CHALLENGE.link} target="_blank" rel="noopener noreferrer" className="block">
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  animate={{
                    boxShadow: [
                      "0 10px 30px rgba(196,181,253,0.25)",
                      "0 10px 45px rgba(196,181,253,0.55)",
                      "0 10px 30px rgba(196,181,253,0.25)",
                    ],
                  }}
                  transition={{ boxShadow: { duration: 2, repeat: Infinity } }}
                  className="relative flex h-12 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-r from-violet-200 to-white text-xs font-black uppercase tracking-wide text-black"
                >
                  <motion.span
                    className="absolute inset-y-0 w-1/3 -skew-x-12 bg-white/60 blur-md"
                    animate={{ left: ["-40%", "140%"] }}
                    transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 1, ease: "easeInOut" }}
                  />
                  <span className="relative">🚀 Start your journey</span>
                </motion.div>
              </a>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const getMedal = (index: number) => {
  if (index === 0) return "🥇";
  if (index === 1) return "🥈";
  if (index === 2) return "🥉";
  return "🎖️";
};

const formatPlaceLabel = (place: number | string) => {
  const getOrdinal = (n: number) => {
    const j = n % 10;
    const k = n % 100;

    if (j === 1 && k !== 11) return `${n}st`;
    if (j === 2 && k !== 12) return `${n}nd`;
    if (j === 3 && k !== 13) return `${n}rd`;

    return `${n}th`;
  };

  if (typeof place === "number") return getOrdinal(place);

  if (typeof place === "string" && place.includes("-")) {
    const [start, end] = place.split("-").map(Number);
    return `${getOrdinal(start)}–${getOrdinal(end)}`;
  }

  const num = Number(place);
  if (!isNaN(num)) return getOrdinal(num);

  return place;
};

const formatCurrency = (value: any) => {
  if (value === null || value === undefined || value === "") return "₱0";

  if (typeof value === "string") {
    const trimmed = value.trim();

    if (
      trimmed.startsWith("$") ||
      trimmed.startsWith("₱") ||
      trimmed.startsWith("€") ||
      trimmed.startsWith("¥")
    ) {
      return trimmed;
    }

    const numeric = Number(trimmed.replace(/,/g, ""));

    if (!isNaN(numeric)) {
      return `₱${numeric.toLocaleString()}`;
    }

    return trimmed;
  }

  if (typeof value === "number") {
    return `₱${value.toLocaleString()}`;
  }

  return String(value);
};

const CountdownTimer = ({ startDate, endDate }: { startDate: string | null; endDate: string | null }) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isEnded: false,
    hasStarted: false,
  });

  useEffect(() => {
    if (!startDate || !endDate) return;

    const updateTimer = () => {
      const now = new Date().getTime();
      const start = new Date(startDate).getTime();
      const end = new Date(endDate).getTime();

      if (now < start) {
        // Event hasn't started yet
        const distance = start - now;
        setTimeLeft({
          days: Math.floor(distance / (1000 * 60 * 60 * 24)),
          hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distance % (1000 * 60)) / 1000),
          isEnded: false,
          hasStarted: false,
        });
      } else if (now < end) {
        // Event is ongoing
        const distance = end - now;
        setTimeLeft({
          days: Math.floor(distance / (1000 * 60 * 60 * 24)),
          hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distance % (1000 * 60)) / 1000),
          isEnded: false,
          hasStarted: true,
        });
      } else {
        // Event has ended
        setTimeLeft({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          isEnded: true,
          hasStarted: true,
        });
      }
    };

    updateTimer();
    const interval = window.setInterval(updateTimer, 1000);

    return () => window.clearInterval(interval);
  }, [startDate, endDate]);

  if (!startDate || !endDate) return null;

  if (timeLeft.isEnded) {
    return (
      <div className="mb-4 rounded-2xl border border-red-500/40 bg-gradient-to-br from-red-600/15 to-red-900/10 p-4 shadow-[0_0_30px_rgba(239,68,68,0.15)] backdrop-blur-lg">
        <div className="flex items-center justify-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />
          <p className="text-sm font-black uppercase tracking-wider text-red-300">Event Ended</p>
        </div>
      </div>
    );
  }

  const statusLabel = timeLeft.hasStarted ? "Ending In" : "Starting In";
  const statusIcon = timeLeft.hasStarted ? "⏱️" : "⏳";

  return (
    <div className="mb-4 overflow-hidden rounded-2xl border border-violet-300/30 bg-gradient-to-br from-violet-600/15 via-violet-700/8 to-purple-900/10 p-4 shadow-[0_0_40px_rgba(205,212,224,0.2)] backdrop-blur-xl">
      <div className="mb-3 flex items-center justify-center gap-2">
        <span className="text-lg">{statusIcon}</span>
        <p className="text-xs font-black uppercase tracking-[0.16em] text-violet-300">{statusLabel}</p>
      </div>
      
      <div className="grid grid-cols-4 gap-2.5">
        {[
          { value: timeLeft.days, label: "Days" },
          { value: timeLeft.hours, label: "Hours" },
          { value: timeLeft.minutes, label: "Minutes" },
          { value: timeLeft.seconds, label: "Seconds" },
        ].map((item) => (
          <div 
            key={item.label} 
            className="group relative flex flex-col items-center rounded-xl border border-violet-300/25 bg-gradient-to-b from-black/50 to-violet-900/20 px-2 py-2.5 shadow-[0_0_20px_rgba(205,212,224,0.1)] transition-all duration-300 hover:border-violet-300/45 hover:shadow-[0_0_30px_rgba(205,212,224,0.25)]"
          >
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-300/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            
            <span className="text-lg font-black text-white md:text-xl">
              {String(item.value).padStart(2, "0")}
            </span>
            <span className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-violet-300/70 group-hover:text-violet-300 transition-colors">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const EventSection = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [direction, setDirection] = useState(1);

  const sortedEvents = useMemo(() => {
    return [...events].sort(
      (a, b) => (a.order_id ?? 999) - (b.order_id ?? 999)
    );
  }, [events]);

  const totalPages = Math.ceil(sortedEvents.length / EVENTS_PER_PAGE);
  const hasMultiplePages = totalPages > 1;

  const visibleEvents = useMemo(() => {
    const start = currentPage * EVENTS_PER_PAGE;
    return sortedEvents.slice(start, start + EVENTS_PER_PAGE);
  }, [sortedEvents, currentPage]);


  const nextPage = () => {
    if (!hasMultiplePages) return;

    setDirection(1);
    setCurrentPage((prev) => (prev + 1 >= totalPages ? 0 : prev + 1));
  };

  const prevPage = () => {
    if (!hasMultiplePages) return;

    setDirection(-1);
    setCurrentPage((prev) => (prev - 1 < 0 ? totalPages - 1 : prev - 1));
  };

  useEffect(() => {
    let isMounted = true;

    const fetchAndUpdate = async () => {
      const { getEvents } = await import("@/lib/winners2");
      const data = await getEvents();

      if (isMounted) {
        setEvents(Array.isArray(data) ? data : []);
      }
    };

    fetchAndUpdate();

    const interval = window.setInterval(fetchAndUpdate, 15000);

    return () => {
      isMounted = false;
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (currentPage > 0 && currentPage >= totalPages) {
      setCurrentPage(0);
    }
  }, [currentPage, totalPages]);

  return (
    <section
      id="events"
      className="relative -mt-px scroll-mt-20 overflow-hidden bg-[#050608] py-12 pb-6 text-white md:py-16 md:pb-8"
    >
      <div className="container relative z-10 mx-auto px-4">
        <div className="mx-auto mb-8 max-w-7xl">
          <div className="mb-5 flex justify-center sm:justify-start">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-white/[0.04] px-4 py-2 text-[10px] font-black uppercase tracking-[0.22em] text-violet-100/80 shadow-[0_10px_30px_rgba(0,0,0,0.35)] backdrop-blur-xl">
              🏆 Events & Prizes
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-5 rounded-[2rem] border border-white/10 bg-white/[0.035] p-5 shadow-[0_30px_100px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:flex-row md:p-6">
            <div className="text-center sm:text-left">
              <h2 className="text-3xl font-black uppercase tracking-[-0.05em] md:text-5xl">
                <span className="text-white">Live</span>{" "}
                <span className="bg-gradient-to-r from-violet-300 via-white to-violet-500 bg-clip-text text-transparent">
                  & Upcoming Events
                </span>
              </h2>

              <p className="mx-auto mt-2 max-w-xl text-sm font-medium text-white/45 sm:mx-0 md:text-base">
                Join events, claim rewards, and compete for exclusive prizes.
              </p>
            </div>

            {hasMultiplePages && (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={prevPage}
                  className="group flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-white/70 backdrop-blur-xl transition-all duration-300 hover:border-violet-300/40 hover:bg-violet-400/10 hover:text-white"
                >
                  <ChevronLeft className="h-5 w-5 transition-transform group-hover:-translate-x-0.5" />
                </button>

                <div className="rounded-2xl border border-white/10 bg-black/35 px-5 py-2 backdrop-blur-xl">
                  <span className="text-sm font-bold text-white">
                    {currentPage + 1}
                  </span>
                  <span className="mx-2 text-white/30">/</span>
                  <span className="text-sm font-semibold text-white/55">
                    {totalPages}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={nextPage}
                  className="group flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-200/40 bg-gradient-to-br from-violet-100 via-violet-200 to-white text-black shadow-[0_12px_35px_rgba(255,198,207,0.38)] transition-all duration-300 hover:scale-105 hover:brightness-110"
                >
                  <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        <VipChallengeCard />

        {events.length > 0 ? (
          <div className="relative mx-auto max-w-7xl overflow-hidden">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentPage}
                custom={direction}
                initial={{
                  opacity: 0,
                  x: direction > 0 ? 60 : -60,
                  scale: 0.98,
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                  scale: 1,
                }}
                exit={{
                  opacity: 0,
                  x: direction > 0 ? -60 : 60,
                  scale: 0.98,
                }}
                transition={{
                  duration: 0.35,
                  ease: "easeOut",
                }}
                className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
              >
                {visibleEvents.map((ev, cardIdx) => (
                  <motion.div
                    key={ev.id}
                    className="h-full w-full"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: cardIdx * 0.1, ease: "easeOut" }}
                    whileHover={{ y: -6 }}
                  >
                    <Card className="group relative flex min-h-[680px] flex-col overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#0B0B14]/95 via-[#11111F]/95 to-[#09090F]/95 p-6 text-white shadow-[0_30px_80px_rgba(0,0,0,0.75)] backdrop-blur-2xl transition-all duration-300 hover:border-violet-300/35 hover:shadow-[0_30px_90px_rgba(139,92,246,0.25)]">
                      <div className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-violet-500/0 blur-3xl transition-all duration-500 group-hover:bg-violet-500/20" />
                      <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-violet-200/60 to-transparent" />

                      <div className="mb-3 rounded-3xl border border-white/10 bg-white/[0.04] px-4 py-4 text-center shadow-inner shadow-white/5">
                        <h3 className="line-clamp-2 text-xl font-black leading-tight text-white sm:text-2xl">
                          {ev.description}
                        </h3>

                        {ev.sub_description && (
                          <p className="mt-1 line-clamp-3 text-[10px] font-semibold leading-[1.15] text-violet-300/85 sm:text-[11px]">
                            {ev.sub_description}
                          </p>
                        )}
                      </div>

                      {(ev.start_date || ev.draw_date) && (
                        <CountdownTimer startDate={ev.start_date} endDate={ev.draw_date} />
                      )}
            
                      {(ev.prize_pool || ev.min_deposit) && (
                        <div
                          className={`mb-3 grid gap-2 ${
                            ev.prize_pool && ev.min_deposit
                              ? "grid-cols-2"
                              : "grid-cols-1"
                          }`}
                        >
                          {ev.prize_pool && (
                            <div className="rounded-xl border border-violet-300/15 bg-black/40 p-2.5 text-center">
                              <p className="text-[10px] font-bold text-white/45">
                                🏆 Prize Pool
                              </p>

                              <motion.p
                                className="text-sm font-black text-violet-200"
                                animate={{ scale: [1, 1.06, 1] }}
                                transition={{ duration: 2.4, repeat: Infinity }}
                              >
                                {formatCurrency(ev.prize_pool)}
                              </motion.p>
                            </div>
                          )}

                          {ev.min_deposit && (
                            <div className="rounded-xl border border-violet-300/15 bg-black/40 p-2.5 text-center">
                              <p className="text-[10px] font-bold text-white/45">
                                💰 Minimum
                              </p>

                              <p className="text-sm font-black text-violet-200">
                                {formatCurrency(ev.min_deposit)}
                              </p>
                            </div>
                          )}
                        </div>
                      )}

                      {ev.distribution?.length > 0 && (
                        <ul className="mb-3 rounded-xl border border-white/10 bg-black/35 px-2 text-xs">
                          {ev.distribution.map((prize: any, idx: number) => (
                            <motion.li
                              key={idx}
                              initial={{ opacity: 0, x: -12 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.2 + cardIdx * 0.1 + idx * 0.05 }}
                              className="flex items-center justify-between gap-2 border-b border-white/10 py-1.5 last:border-none"
                            >
                              <span className="flex min-w-0 items-center gap-1.5">
                                <span>{getMedal(idx)}</span>

                                <span className="truncate text-white/75">
                                  {formatPlaceLabel(prize.place)}
                                </span>
                              </span>

                              <span className="shrink-0 font-black text-violet-200">
                                {formatCurrency(prize.amount)}
                              </span>
                            </motion.li>
                          ))}
                        </ul>
                      )}

                      <div className="mt-auto border-t border-white/10 pt-4">
                        {ev.link && (
                          <a
                            href={ev.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block w-full"
                          >
                            <Button className="h-11 w-full rounded-xl bg-gradient-to-r from-violet-200 to-white px-4 text-xs font-black uppercase tracking-wide text-black shadow-[0_10px_30px_rgba(226,232,240,0.25)] transition-all hover:brightness-105">
                              JOIN NOW
                            </Button>
                          </a>
                        )}
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>

            {hasMultiplePages && (
              <div className="mt-6 flex justify-center gap-2">
                {Array.from({ length: totalPages }).map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setDirection(i > currentPage ? 1 : -1);
                      setCurrentPage(i);
                    }}
                    className={`h-2.5 rounded-full transition-all ${
                      currentPage === i
                        ? "w-8 bg-violet-200"
                        : "w-2.5 bg-white/20 hover:bg-white/45"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="mx-auto max-w-sm rounded-2xl border border-violet-300/15 bg-black/45 px-5 py-6 text-center backdrop-blur-xl">
            <p className="text-sm font-bold text-violet-200">
              Loading events...
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default EventSection;