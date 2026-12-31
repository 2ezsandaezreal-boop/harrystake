import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import StakeLeaderboard from "@/components/StakeLeaderboard";

const EVENTS_PER_PAGE = 3;

const getMedal = (index: number) => {
  switch (index) {
    case 0:
      return "🥇";
    case 1:
      return "🥈";
    case 2:
      return "🥉";
    default:
      return "🎖️";
  }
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

const EventSection = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [timeLeft, setTimeLeft] = useState<{ [key: number]: any }>({});
  const [currentPage, setCurrentPage] = useState(0);
  const [direction, setDirection] = useState(1);

  const sortedEvents = useMemo(() => {
    return [...events].sort((a, b) => Number(a.order_id || 0) - Number(b.order_id || 0));
  }, [events]);

  const totalPages = Math.ceil(sortedEvents.length / EVENTS_PER_PAGE);
  const hasMultiplePages = totalPages > 1;

  const visibleEvents = useMemo(() => {
    const start = currentPage * EVENTS_PER_PAGE;
    const pageEvents = sortedEvents.slice(start, start + EVENTS_PER_PAGE);

    while (pageEvents.length < EVENTS_PER_PAGE) {
      pageEvents.push(null);
    }

    return pageEvents;
  }, [sortedEvents, currentPage]);

  const nextPage = () => {
    if (!totalPages) return;
    setDirection(1);
    setCurrentPage((prev) => (prev + 1 >= totalPages ? 0 : prev + 1));
  };

  const prevPage = () => {
    if (!totalPages) return;
    setDirection(-1);
    setCurrentPage((prev) => (prev - 1 < 0 ? totalPages - 1 : prev - 1));
  };

  useEffect(() => {
    let isMounted = true;

    const fetchAndUpdate = async () => {
      const { getEvents } = await import("@/lib/winners2");
      const data = await getEvents();

      if (isMounted && data) {
        setEvents(data);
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

  useEffect(() => {
    if (!events.length) return;

    const updateCountdown = () => {
      const now = new Date();
      const updated: { [key: number]: any } = {};

      events.forEach((ev) => {
        const diff = new Date(ev.draw_date).getTime() - now.getTime();

        updated[ev.id] =
          diff > 0
            ? {
                days: Math.floor(diff / (1000 * 60 * 60 * 24)),
                hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((diff / (1000 * 60)) % 60),
                seconds: Math.floor((diff / 1000) % 60),
              }
            : {
                days: 0,
                hours: 0,
                minutes: 0,
                seconds: 0,
              };
      });

      setTimeLeft(updated);
    };

    updateCountdown();

    const timer = window.setInterval(updateCountdown, 1000);

    return () => window.clearInterval(timer);
  }, [events]);

  return (
    <section
      id="events"
      className="relative -mt-px scroll-mt-20 overflow-hidden bg-[#050608] py-12 pb-4 text-white md:py-14 md:pb-6"
    >
      {/* Background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#050608_0%,#07000f_38%,#0b0116_68%,#000_100%)]" />

        <div className="absolute left-1/2 top-[-14rem] h-[34rem] w-[52rem] -translate-x-1/2 rounded-full bg-violet-500/20 blur-[110px]" />
        <div className="absolute left-[12%] top-[18%] h-80 w-80 rounded-full bg-purple-700/20 blur-[90px]" />
        <div className="absolute right-[10%] top-[24%] h-96 w-96 rounded-full bg-fuchsia-500/10 blur-[100px]" />
        <div className="absolute bottom-[-20rem] left-1/2 h-[42rem] w-[42rem] -translate-x-1/2 rounded-full bg-violet-950/70 blur-[120px]" />

        <div className="absolute left-1/2 top-0 h-[36rem] w-[18rem] -translate-x-1/2 rotate-[-18deg] bg-gradient-to-b from-violet-300/12 via-violet-500/5 to-transparent blur-2xl" />
        <div className="absolute left-1/2 top-0 h-[36rem] w-[18rem] -translate-x-1/2 rotate-[18deg] bg-gradient-to-b from-violet-300/12 via-violet-500/5 to-transparent blur-2xl" />

        <div className="absolute inset-0 opacity-[0.055] [background-image:linear-gradient(rgba(255,255,255,.65)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.65)_1px,transparent_1px)] [background-size:48px_48px]" />
        <div className="absolute inset-0 opacity-[0.08] [background-image:radial-gradient(rgba(226,232,240,.75)_1px,transparent_1px)] [background-size:22px_22px]" />

        <div className="absolute left-1/2 top-[12%] hidden -translate-x-1/2 select-none text-[13rem] font-black leading-none text-white/[0.025] md:block">
          🏆
        </div>

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.18)_52%,rgba(0,0,0,0.88)_100%)]" />

        <div className="absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-[#050608] via-[#050608]/90 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-96 bg-gradient-to-t from-[#050608] via-[#050608]/95 to-transparent" />
      </div>

      <div className="container relative z-10 mx-auto px-4">
        {/* Header */}
        <div className="mx-auto mb-7 max-w-2xl text-center md:mb-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-black/45 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.22em] text-violet-100/80 backdrop-blur-md">
            🏆 Events & Prizes
          </div>

          <h2 className="text-3xl font-black uppercase tracking-[-0.05em] md:text-5xl">
            <span className="text-white">Live</span>{" "}
            <span className="bg-gradient-to-r from-violet-300 via-white to-violet-500 bg-clip-text text-transparent">
              & Upcoming Events
            </span>
          </h2>

          <p className="mx-auto mt-2 max-w-xl text-sm font-medium text-white/45 md:text-base">
            Join events, claim rewards, and compete for exclusive prizes.
          </p>
        </div>

        {/* Gallery controls */}
        {hasMultiplePages && (
          <div className="mx-auto mb-5 flex max-w-6xl items-center justify-between gap-3">
            <div className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-white/80 shadow-[0_0_20px_rgba(255,255,255,0.08)] backdrop-blur-xl">
              Page {currentPage + 1} / {totalPages}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={prevPage}
                className="group grid h-12 w-12 place-items-center rounded-full border border-white/35 bg-white/15 text-white shadow-[0_0_28px_rgba(255,255,255,0.18),inset_0_1px_0_rgba(255,255,255,0.35)] backdrop-blur-xl transition hover:scale-105 hover:border-white/70 hover:bg-white/25 hover:shadow-[0_0_38px_rgba(255,255,255,0.28)] active:scale-95"
                aria-label="Previous events"
              >
                <ChevronLeft
                  className="h-6 w-6 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.95)] transition group-hover:scale-110"
                  strokeWidth={3}
                />
              </button>

              <button
                type="button"
                onClick={nextPage}
                className="group grid h-12 w-12 place-items-center rounded-full border border-white/35 bg-white/15 text-white shadow-[0_0_28px_rgba(255,255,255,0.18),inset_0_1px_0_rgba(255,255,255,0.35)] backdrop-blur-xl transition hover:scale-105 hover:border-white/70 hover:bg-white/25 hover:shadow-[0_0_38px_rgba(255,255,255,0.28)] active:scale-95"
                aria-label="Next events"
              >
                <ChevronRight
                  className="h-6 w-6 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.95)] transition group-hover:scale-110"
                  strokeWidth={3}
                />
              </button>
            </div>
          </div>
        )}

        {events.length > 0 ? (
          <div className="relative mx-auto max-w-7xl overflow-visible px-1 py-3">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentPage}
                custom={direction}
                initial={{
                  opacity: 0,
                  x: direction > 0 ? 80 : -80,
                  scale: 0.98,
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                  scale: 1,
                }}
                exit={{
                  opacity: 0,
                  x: direction > 0 ? -80 : 80,
                  scale: 0.98,
                }}
                transition={{
                  duration: 0.35,
                  ease: "easeOut",
                }}
                className="grid w-full auto-rows-fr grid-cols-1 items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-3"
              >
                {visibleEvents.map((ev, index) => {
                  if (!ev) {
                    return (
                      <div
                        key={`empty-${currentPage}-${index}`}
                        className="hidden h-full min-h-[640px] sm:block"
                      />
                    );
                  }

                  return (
                    <motion.div
                      key={ev.id}
                      initial={{
                        opacity: 0,
                        y: 22,
                        scale: 0.96,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        scale: 1,
                      }}
                      transition={{
                        delay: index * 0.08,
                        duration: 0.28,
                        ease: "easeOut",
                      }}
                      whileHover={{
                        y: -5,
                      }}
                      className="flex h-full w-full"
                    >
                      <Card className="group relative flex h-full min-h-[640px] w-full flex-col overflow-hidden rounded-[1.75rem] border border-white/10 bg-black/55 p-4 text-white shadow-[0_22px_70px_rgba(0,0,0,0.72),0_0_34px_rgba(205,212,224,0.12)] backdrop-blur-2xl transition duration-300 hover:border-violet-300/35 hover:shadow-[0_24px_85px_rgba(0,0,0,0.8),0_0_55px_rgba(205,212,224,0.24)] sm:p-5">
                        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(205,212,224,0.2),transparent_40%),linear-gradient(135deg,rgba(255,255,255,0.07)_0%,transparent_42%)] opacity-90" />
                        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-200/50 to-transparent" />
                        <div className="pointer-events-none absolute -right-16 -top-16 h-32 w-32 rounded-full bg-violet-500/15 blur-2xl transition duration-300 group-hover:bg-violet-400/25" />

                        <div className="relative z-10 flex h-full min-h-0 flex-col">
                          {/* Top */}
                          <div className="mb-3 flex items-start justify-between gap-2">
                            <span className="line-clamp-1 rounded-full border border-violet-300/25 bg-violet-500/20 px-3 py-1 text-[10px] font-black uppercase tracking-wide text-violet-100 shadow-[0_0_18px_rgba(205,212,224,0.18)]">
                              {ev.title}
                            </span>

                            {ev.draw_date && (
                              <span className="shrink-0 rounded-full border border-white/10 bg-black/45 px-2.5 py-1 text-[10px] font-bold text-violet-200/80">
                                {new Date(ev.draw_date).toLocaleDateString()}
                              </span>
                            )}
                          </div>

                          {/* Title */}
                          <div className="mb-2 rounded-2xl border border-white/10 bg-white/[0.035] px-3 py-2.5 text-center">
                            <h3 className="line-clamp-2 text-xl font-black leading-tight text-white sm:text-2xl">
                              {ev.description}
                            </h3>

                            {ev.sub_description && (
                              <p className="mt-1 line-clamp-3 text-[10px] font-semibold leading-[1.15] text-violet-300/85 sm:text-[11px]">
                                {ev.sub_description}
                              </p>
                            )}
                          </div>

                          {/* Countdown */}
                          {ev.draw_date && (
                            <div className="mb-3 grid grid-cols-4 gap-1.5">
                              {["days", "hours", "minutes", "seconds"].map((unit) => (
                                <div
                                  key={unit}
                                  className="rounded-xl border border-violet-300/15 bg-violet-500/10 px-1.5 py-2 text-center shadow-inner"
                                >
                                  <p className="text-sm font-black leading-none text-violet-100 sm:text-base">
                                    {timeLeft[ev.id]?.[unit] ?? 0}
                                  </p>

                                  <p className="mt-1 text-[7px] font-black uppercase tracking-wide text-white/35">
                                    {unit}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Prize / Deposit */}
                          {(ev.prize_pool || ev.min_deposit) && (
                            <div
                              className={`mb-3 grid gap-2 ${
                                ev.prize_pool && ev.min_deposit ? "grid-cols-2" : "grid-cols-1"
                              }`}
                            >
                              {ev.prize_pool && (
                                <div className="rounded-xl border border-violet-300/15 bg-black/40 p-2.5 text-center">
                                  <p className="text-[10px] font-bold text-white/45">
                                    🏆 Prize Pool
                                  </p>

                                  <p className="text-sm font-black text-violet-200">
                                    ₱{Number(ev.prize_pool).toLocaleString()}
                                  </p>
                                </div>
                              )}

                              {ev.min_deposit && (
                                <div className="rounded-xl border border-violet-300/15 bg-black/40 p-2.5 text-center">
                                  <p className="text-[10px] font-bold text-white/45">
                                    💰 Minimum
                                  </p>

                                  <p className="text-sm font-black text-violet-200">
                                    ₱{Number(ev.min_deposit).toLocaleString()}
                                  </p>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Distribution */}
                          {ev.distribution?.length > 0 && (
                            <ul className="mb-3 rounded-xl border border-white/10 bg-black/35 px-2 text-xs">
                              {ev.distribution.slice(0, 8).map((prize: any, idx: number) => (
                                <li
                                  key={idx}
                                  className="flex items-center justify-between gap-2 border-b border-white/10 py-1.5 last:border-none"
                                >
                                  <span className="flex min-w-0 items-center gap-1.5">
                                    <span>{getMedal(idx)}</span>
                                    <span className="truncate text-white/75">
                                      {formatPlaceLabel(prize.place)}
                                    </span>
                                  </span>

                                  <span className="shrink-0 font-black text-violet-200">
                                    {typeof prize.amount === "number"
                                      ? `₱${prize.amount.toLocaleString()}`
                                      : prize.amount}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}

                          {/* Footer */}
                          <div className="mt-auto pt-2">
                            {ev.title?.toLowerCase().includes("current event") ? (
                              <div className="grid grid-cols-2 gap-2">
                                <a
                                  href="https://m.me/xharry"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="block"
                                >
                                  <Button className="h-9 w-full rounded-xl bg-violet-300 px-3 text-xs font-black text-black shadow-[0_0_22px_rgba(226,232,240,0.18)] hover:bg-white">
                                    Message
                                  </Button>
                                </a>

                                <a
                                  href="https://discord.com/channels/1345754379101147217/1493267919331922030"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="block"
                                >
                                  <Button className="h-9 w-full rounded-xl border border-violet-300/25 bg-violet-700/55 px-3 text-xs font-black text-white hover:bg-violet-600">
                                    Fill Out
                                  </Button>
                                </a>
                              </div>
                            ) : (
                              ev.link && (
                                <a
                                  href={ev.link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="block"
                                >
                                  <Button className="h-9 w-full rounded-xl bg-violet-300 px-3 text-xs font-black text-black shadow-[0_0_22px_rgba(226,232,240,0.18)] hover:bg-white">
                                    JOIN NOW
                                  </Button>
                                </a>
                              )
                            )}
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>
        ) : (
          <div className="mx-auto max-w-sm rounded-2xl border border-violet-300/15 bg-black/45 px-5 py-6 text-center backdrop-blur-xl">
            <p className="text-sm font-bold text-violet-200">
              Loading events...
            </p>
          </div>
        )}

        {/* Dot indicators */}
        {hasMultiplePages && (
          <div className="mt-5 flex justify-center gap-2">
            {Array.from({ length: totalPages }).map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => {
                  setDirection(index > currentPage ? 1 : -1);
                  setCurrentPage(index);
                }}
                className={`h-2.5 rounded-full transition-all ${
                  currentPage === index
                    ? "w-8 bg-violet-200"
                    : "w-2.5 bg-white/20 hover:bg-white/40"
                }`}
                aria-label={`Go to events page ${index + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default EventSection;