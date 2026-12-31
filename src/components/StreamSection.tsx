import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BRAND, LINKS } from "@/lib/brand";
import {
  BadgePercent,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  ExternalLink,
  Gift,
  Radio,
  Sparkles,
  Trophy,
  Users,
  Video,
} from "lucide-react";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";


dayjs.extend(utc);

type StreamSectionProps = {
  channel?: string;
};

type StreamInfo = {
  isLive: boolean;
  viewers: number;
  startTime: Date | null;
};

type BoardType = "gifts" | "gifts_week" | "gifts_month";

const casinoCards = [
  { value: "A", suit: "♠", className: "left-[6%] top-[16%] -rotate-12" },
  { value: "K", suit: "♦", className: "left-[11%] top-[25%] rotate-6" },
  { value: "Q", suit: "♣", className: "right-[8%] top-[16%] rotate-12" },
  { value: "J", suit: "♥", className: "right-[14%] top-[27%] -rotate-6" },
  { value: "7", suit: "♠", className: "left-[8%] bottom-[19%] rotate-12" },
  { value: "10", suit: "♦", className: "right-[7%] bottom-[18%] -rotate-12" },
  { value: "A", suit: "♥", className: "left-[25%] top-[11%] rotate-12" },
  { value: "K", suit: "♣", className: "right-[25%] bottom-[12%] -rotate-12" },
];

const casinoSymbols = ["♠", "♥", "♦", "♣", "STAKE", "KICK", "$"];

const StreamSection = ({ channel = BRAND.kickChannel }: StreamSectionProps) => {
  const [stream, setStream] = useState<StreamInfo>({
    isLive: false,
    viewers: 0,
    startTime: null,
  });

  const [elapsed, setElapsed] = useState("-");
  const [leaderboards, setLeaderboards] = useState<any>(null);
  const [boardType, setBoardType] = useState<BoardType>("gifts");

  const leaderboard = leaderboards ? leaderboards[boardType] || [] : [];

  const getBoardTitle = () => {
    if (boardType === "gifts") return "Lifetime";
    if (boardType === "gifts_week") return "Weekly";
    return "Monthly";
  };

  const nextBoard = () => {
    if (boardType === "gifts") setBoardType("gifts_week");
    else if (boardType === "gifts_week") setBoardType("gifts_month");
    else setBoardType("gifts");
  };

  const prevBoard = () => {
    if (boardType === "gifts") setBoardType("gifts_month");
    else if (boardType === "gifts_month") setBoardType("gifts_week");
    else setBoardType("gifts");
  };

  useEffect(() => {
    const fetchStreamStatus = async () => {
      try {
        const response = await fetch(`https://kick.com/api/v2/channels/${channel}`);
        const data = await response.json();

        const livestream = data?.livestream;
        const isLive = Boolean(livestream?.is_live);

        setStream({
          isLive,
          viewers: isLive ? Number(livestream?.viewer_count || 0) : 0,
          startTime:
            isLive && livestream?.created_at
              ? dayjs.utc(livestream.created_at).toDate()
              : null,
        });
      } catch (error) {
        console.error("Error fetching stream info:", error);

        setStream({
          isLive: false,
          viewers: 0,
          startTime: null,
        });
      }
    };

    fetchStreamStatus();

    const interval = window.setInterval(fetchStreamStatus, 60000);

    return () => window.clearInterval(interval);
  }, [channel]);

  useEffect(() => {
    const fetchLeaderboards = async () => {
      try {
        const response = await fetch(
          `https://kick.com/api/v2/channels/${channel}/leaderboards`
        );
        const data = await response.json();

        setLeaderboards(data);
      } catch (error) {
        console.error("Error fetching leaderboard:", error);
        setLeaderboards({});
      }
    };

    fetchLeaderboards();
  }, [channel]);

  useEffect(() => {
    if (!stream.startTime) {
      setElapsed("-");
      return;
    }

    const updateElapsed = () => {
      const diffInSeconds = dayjs().diff(dayjs(stream.startTime), "second");

      if (diffInSeconds <= 0) {
        setElapsed("-");
        return;
      }

      const hours = Math.floor(diffInSeconds / 3600);
      const minutes = Math.floor((diffInSeconds % 3600) / 60);

      setElapsed(`${hours}h ${minutes}m`);
    };

    updateElapsed();

    const interval = window.setInterval(updateElapsed, 60000);

    return () => window.clearInterval(interval);
  }, [stream.startTime]);

  return (
    <section
      id="stream"
      className="relative min-h-screen -mb-px -mt-px overflow-hidden bg-[#050608] pb-16 pt-10 text-white md:pb-20 md:pt-14"
    >
      {/* Casino Background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(205,212,224,0.32),transparent_30%),radial-gradient(circle_at_80%_18%,rgba(205,212,224,0.16),transparent_24%),radial-gradient(circle_at_50%_105%,rgba(142,9,50,0.65),transparent_42%),linear-gradient(180deg,#050608_0%,#090010_45%,#000_100%)]" />

        <div className="absolute inset-0 opacity-[0.045] [background-image:linear-gradient(rgba(255,255,255,.7)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.7)_1px,transparent_1px)] [background-size:42px_42px]" />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.36)_62%,rgba(0,0,0,0.9)_100%)]" />

        <div className="absolute -left-32 top-10 h-80 w-80 rounded-full bg-purple-700/25 blur-3xl" />
        <div className="absolute -right-36 top-16 h-96 w-96 rounded-full bg-fuchsia-500/12 blur-3xl" />
        <div className="absolute bottom-[-12rem] left-1/2 h-[30rem] w-[30rem] -translate-x-1/2 rounded-full bg-purple-950/70 blur-3xl" />

        <div className="absolute inset-0 overflow-hidden opacity-[0.06]">
          {Array.from({ length: 34 }).map((_, index) => {
            const symbol = casinoSymbols[index % casinoSymbols.length];
            const isText = symbol === "STAKE" || symbol === "KICK";

            return (
              <span
                key={index}
                className={`absolute font-black text-white ${
                  isText ? "text-lg md:text-2xl" : "text-3xl md:text-5xl"
                }`}
                style={{
                  left: `${(index * 17) % 100}%`,
                  top: `${(index * 23) % 100}%`,
                  transform: `rotate(${index % 2 === 0 ? -14 : 14}deg)`,
                }}
              >
                {symbol}
              </span>
            );
          })}
        </div>

        {casinoCards.map((card, index) => (
          <div
            key={`${card.value}-${index}`}
            className={`absolute hidden h-24 w-16 rounded-xl border border-white/10 bg-white/[0.045] shadow-[0_18px_60px_rgba(0,0,0,0.55)] backdrop-blur-sm lg:block ${card.className}`}
          >
            <div className="absolute left-2 top-1.5 text-base font-black text-purple-100/35">
              {card.value}
            </div>
            <div className="absolute inset-0 flex items-center justify-center text-3xl text-purple-100/25">
              {card.suit}
            </div>
          </div>
        ))}

        <div className="absolute left-[22%] top-[12%] hidden h-20 w-14 rotate-[-10deg] rounded-xl border border-purple-300/15 bg-black/45 shadow-[0_18px_60px_rgba(0,0,0,0.5)] backdrop-blur-sm xl:block">
          <div className="absolute left-2 top-1.5 text-sm font-black text-purple-100/35">
            A
          </div>
          <div className="absolute inset-0 flex items-center justify-center text-2xl text-purple-100/25">
            ♠
          </div>
        </div>

        <div className="absolute left-[25%] top-[16%] hidden h-20 w-14 rotate-[8deg] rounded-xl border border-purple-300/15 bg-purple-500/[0.06] shadow-[0_18px_60px_rgba(0,0,0,0.5)] backdrop-blur-sm xl:block">
          <div className="absolute left-2 top-1.5 text-sm font-black text-white/30">
            K
          </div>
          <div className="absolute inset-0 flex items-center justify-center text-2xl text-white/20">
            ♦
          </div>
        </div>

        <div className="absolute right-[24%] bottom-[13%] hidden h-20 w-14 rotate-[10deg] rounded-xl border border-purple-300/15 bg-black/45 shadow-[0_18px_60px_rgba(0,0,0,0.5)] backdrop-blur-sm xl:block">
          <div className="absolute left-2 top-1.5 text-sm font-black text-purple-100/35">
            Q
          </div>
          <div className="absolute inset-0 flex items-center justify-center text-2xl text-purple-100/25">
            ♣
          </div>
        </div>

        <div className="absolute right-[27%] bottom-[16%] hidden h-20 w-14 rotate-[-8deg] rounded-xl border border-purple-300/15 bg-purple-500/[0.06] shadow-[0_18px_60px_rgba(0,0,0,0.5)] backdrop-blur-sm xl:block">
          <div className="absolute left-2 top-1.5 text-sm font-black text-white/30">
            J
          </div>
          <div className="absolute inset-0 flex items-center justify-center text-2xl text-white/20">
            ♥
          </div>
        </div>

        <div className="absolute left-[18%] bottom-[32%] hidden h-14 w-14 rotate-12 rounded-2xl border border-white/10 bg-white/[0.055] p-2.5 shadow-[0_18px_50px_rgba(0,0,0,0.5)] backdrop-blur-sm lg:grid lg:grid-cols-2 lg:gap-1.5">
          <span className="rounded-full bg-purple-200/35" />
          <span className="rounded-full bg-white/20" />
          <span className="rounded-full bg-white/20" />
          <span className="rounded-full bg-purple-200/35" />
        </div>

        <div className="absolute right-[18%] top-[47%] hidden h-12 w-12 -rotate-12 rounded-xl border border-white/10 bg-black/45 p-2 shadow-[0_18px_50px_rgba(0,0,0,0.5)] backdrop-blur-sm lg:grid lg:grid-cols-2 lg:gap-1.5">
          <span className="rounded-full bg-white/20" />
          <span className="rounded-full bg-purple-200/35" />
          <span className="rounded-full bg-purple-200/35" />
          <span className="rounded-full bg-white/20" />
        </div>

        <div className="absolute left-[36%] top-[18%] hidden h-10 w-10 rotate-[18deg] rounded-xl border border-white/10 bg-white/[0.045] p-2 shadow-[0_18px_50px_rgba(0,0,0,0.5)] backdrop-blur-sm xl:grid xl:grid-cols-2 xl:gap-1">
          <span className="rounded-full bg-white/20" />
          <span className="rounded-full bg-purple-200/30" />
          <span className="rounded-full bg-purple-200/30" />
          <span className="rounded-full bg-white/20" />
        </div>

        <div className="absolute right-[35%] top-[72%] hidden h-10 w-10 rotate-[-18deg] rounded-xl border border-white/10 bg-black/45 p-2 shadow-[0_18px_50px_rgba(0,0,0,0.5)] backdrop-blur-sm xl:grid xl:grid-cols-2 xl:gap-1">
          <span className="rounded-full bg-purple-200/30" />
          <span className="rounded-full bg-white/20" />
          <span className="rounded-full bg-white/20" />
          <span className="rounded-full bg-purple-200/30" />
        </div>

        <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#050608] to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#050608] via-[#050608]/90 to-transparent" />
      </div>

      <div className="container relative z-10 mx-auto px-4">
        {/* Title */}
        <div className="mx-auto mb-5 max-w-2xl text-center">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-purple-300/20 bg-black/50 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.22em] text-purple-100/80 backdrop-blur-md">
            <Radio className="h-3.5 w-3.5" />
            Live on Kick
          </div>

          <h2 className="text-4xl font-black uppercase tracking-[-0.06em] text-white md:text-5xl">
            STR
            <span className="bg-gradient-to-r from-purple-300 via-white to-purple-400 bg-clip-text text-transparent">
              EAM
            </span>
          </h2>

          <p className="mx-auto mt-1.5 max-w-md text-xs font-medium text-white/45">
            Watch me play, grind, and chase wins live on Kick.
          </p>
        </div>

        {/* Main Layout */}
        <div className="mx-auto grid max-w-6xl items-stretch gap-3 lg:grid-cols-[minmax(0,1fr)_280px] xl:grid-cols-[minmax(0,1fr)_290px]">
          {/* Stream Card */}
          <Card className="flex h-full flex-col overflow-hidden rounded-[1.35rem] border border-white/10 bg-black/55 shadow-[0_22px_80px_rgba(0,0,0,0.82),0_0_55px_rgba(205,212,224,0.16)] backdrop-blur-2xl">
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-black/45 px-3 py-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wide ${
                    stream.isLive
                      ? "bg-purple-500 text-white shadow-[0_0_20px_rgba(205,212,224,0.5)]"
                      : "border border-white/10 bg-white/[0.06] text-white/60"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      stream.isLive ? "bg-white" : "bg-white/35"
                    }`}
                  />
                  {stream.isLive ? "Live" : "Offline"}
                </span>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/15 bg-purple-500/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-purple-100/75">
                  <Radio className="h-3 w-3" />
                  Kick
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-white/55">
                <span className="rounded-full border border-white/10 bg-black/35 px-2.5 py-1">
                  XHARRY
                </span>
                <span className="rounded-full border border-purple-300/15 bg-purple-500/10 px-2.5 py-1 text-purple-100/70">
                  Code XHARRY
                </span>
              </div>
            </div>

            {/* Stream */}
            <div className="relative">
              {stream.isLive ? (
                <iframe
                  src={`https://player.kick.com/${channel}`}
                  className="aspect-video w-full"
                  frameBorder="0"
                  allowFullScreen
                  title="Kick Stream"
                />
              ) : (
                <div className="relative aspect-[16/8.4] w-full overflow-hidden bg-black md:aspect-video">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(120,128,142,0.35),transparent_45%),linear-gradient(180deg,#0b0d11_0%,#050608_100%)]" />
                  <div className="absolute inset-0 opacity-[0.04] [background-image:linear-gradient(rgba(255,255,255,.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.6)_1px,transparent_1px)] [background-size:36px_36px]" />

                  <div className="absolute inset-0 flex items-center justify-center pb-16 md:pb-12">
                    <img
                      src="/ghoul-logo.png"
                      alt={`${BRAND.name} logo`}
                      className="aspect-square h-[62%] w-auto rounded-full object-cover opacity-90 ring-1 ring-white/15 drop-shadow-[0_0_40px_rgba(205,212,224,0.35)]"
                    />
                  </div>

                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                  <div className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/70 px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-white/65 backdrop-blur-md">
                    Currently Offline
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
                    <div className="rounded-xl border border-white/10 bg-black/65 px-3 py-2 backdrop-blur-md">
                      <p className="text-xs font-black uppercase tracking-wide text-white">
                        Stream is Offline
                      </p>
                      <p className="mt-0.5 text-[11px] text-white/45">
                        Watch when XHARRY goes live.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Compact Footer */}
            <div className="grid gap-2 p-2.5 md:grid-cols-[1fr_auto] md:items-center">
              <div className="grid grid-cols-3 gap-1.5">
                <div className="rounded-lg border border-white/10 bg-black/45 p-2">
                  <Users className="mb-0.5 h-3.5 w-3.5 text-purple-300" />
                  <p className="text-[8px] font-bold uppercase tracking-wide text-white/35">
                    Viewers
                  </p>
                  <p className="text-xs font-black text-white">{stream.viewers}</p>
                </div>

                <div className="rounded-lg border border-white/10 bg-black/45 p-2">
                  <Clock className="mb-0.5 h-3.5 w-3.5 text-purple-300" />
                  <p className="text-[8px] font-bold uppercase tracking-wide text-white/35">
                    Time
                  </p>
                  <p className="text-xs font-black text-white">{elapsed}</p>
                </div>

                <div className="rounded-lg border border-white/10 bg-black/45 p-2">
                  <Video className="mb-0.5 h-3.5 w-3.5 text-purple-300" />
                  <p className="text-[8px] font-bold uppercase tracking-wide text-white/35">
                    Platform
                  </p>
                  <p className="text-xs font-black text-white">Kick</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5 md:w-28 md:grid-cols-1">
                <Button
                  asChild
                  className="h-8 rounded-full bg-white px-3 text-[10px] font-black uppercase tracking-wide text-black hover:bg-purple-100"
                >
                  <a
                    href={`https://kick.com/${channel}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Watch
                    <ExternalLink className="ml-1 h-3 w-3" />
                  </a>
                </Button>

                <Button
                  asChild
                  className="h-8 rounded-full border border-purple-300/25 bg-purple-700/45 px-3 text-[10px] font-black uppercase tracking-wide text-white hover:bg-purple-600/55"
                >
                  <a
                    href={LINKS.stakeGames}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Code
                    <BadgePercent className="ml-1 h-3 w-3" />
                  </a>
                </Button>
              </div>
            </div>
          </Card>

          {/* Compact Leaderboard Card */}
          <Card className="relative flex h-full flex-col overflow-hidden rounded-[1.35rem] border border-white/10 bg-black/55 p-2.5 shadow-[0_22px_80px_rgba(0,0,0,0.78),0_0_45px_rgba(205,212,224,0.15)] backdrop-blur-2xl">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_0%,rgba(205,212,224,0.18),transparent_42%)]" />

            <div className="relative flex h-full flex-col">
              {/* Compact Header */}
              <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-purple-300/15 bg-purple-500/10 px-2 py-1.5">
                <button
                  onClick={prevBoard}
                  className="grid h-6 w-6 shrink-0 place-items-center rounded-lg border border-white/10 bg-black/45 text-purple-200 transition hover:border-purple-300/40 hover:bg-purple-500/15"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>

                <div className="min-w-0 text-center">
                  <div className="mx-auto mb-0.5 grid h-6 w-6 place-items-center rounded-lg bg-gradient-to-br from-purple-200 to-white text-black">
                    <Trophy className="h-3 w-3" />
                  </div>

                  <p className="text-[12px] font-black uppercase tracking-[0.16em] text-purple-100/60">
                    Top Gifters
                  </p>

                  <h3 className="text-xs font-black uppercase tracking-[-0.04em] text-white">
                    {getBoardTitle()}
                  </h3>
                </div>

                <button
                  onClick={nextBoard}
                  className="grid h-6 w-6 shrink-0 place-items-center rounded-lg border border-white/10 bg-black/45 text-purple-200 transition hover:border-purple-300/40 hover:bg-purple-500/15"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Compact List */}
              <div className="flex flex-1 flex-col rounded-xl border border-white/10 bg-black/45 p-1.5">
                {!leaderboards ? (
                  <div className="flex flex-1 flex-col items-center justify-center gap-2">
                    <div className="h-6 w-6 animate-spin rounded-full border-4 border-purple-300/20 border-t-purple-300" />
                    <p className="text-[8px] font-black uppercase tracking-[0.2em] text-white/35">
                      Loading
                    </p>
                  </div>
                ) : leaderboard.length === 0 ? (
                  <div className="flex flex-1 flex-col items-center justify-center text-center">
                    <Sparkles className="mb-2 h-5 w-5 text-white/25" />
                    <p className="text-[10px] font-bold text-white/50">
                      No data available
                    </p>
                  </div>
                ) : (
                  <div className="grid flex-1 grid-rows-10 gap-1">
                    {leaderboard.slice(0, 10).map((user: any, index: number) => {
                      const isTopOne = index === 0;
                      const isTopTwo = index === 1;
                      const isTopThree = index === 2;

                      return (
                        <div
                          key={user.user_id ?? `${user.username}-${index}`}
                          className={`min-h-0 rounded-md border px-1.5 py-1 ${
                            isTopOne
                              ? "border-yellow-400/25 bg-yellow-400/10"
                              : isTopTwo
                              ? "border-zinc-300/20 bg-zinc-300/10"
                              : isTopThree
                              ? "border-amber-500/25 bg-amber-500/10"
                              : "border-white/5 bg-white/[0.04]"
                          }`}
                        >
                          <div className="flex h-full items-center justify-between gap-1.5">
                            <div className="flex min-w-0 items-center gap-1.5">
                              <div
                                className={`grid h-5 w-5 shrink-0 place-items-center rounded-md text-[8px] font-black ${
                                  isTopOne
                                    ? "bg-yellow-400 text-black"
                                    : isTopTwo
                                    ? "bg-zinc-300 text-black"
                                    : isTopThree
                                    ? "bg-amber-600 text-white"
                                    : "bg-purple-300/10 text-purple-200"
                                }`}
                              >
                                {isTopOne ? (
                                  <Crown className="h-3 w-3" />
                                ) : (
                                  index + 1
                                )}
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-[12px] font-black leading-none text-white uppercase">
                                  {user.username}
                                </p>
                               
                              </div>
                            </div>

                            <div
                              className={`flex shrink-0 items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[12px] font-black ${
                                isTopOne
                                  ? "bg-yellow-400/15 text-yellow-300"
                                  : isTopTwo
                                  ? "bg-zinc-300/15 text-zinc-200"
                                  : isTopThree
                                  ? "bg-amber-600/15 text-amber-400"
                                  : "bg-purple-300/10 text-purple-200"
                              }`}
                            >
                              <Gift className="h-2.5 w-2.5" />
                              {user.quantity}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default StreamSection;