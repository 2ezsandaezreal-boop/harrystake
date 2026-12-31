import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ExternalLink, Sparkles } from "lucide-react";
import AnimatedNumber from "@/components/AnimatedNumber";
import { Stagger, StaggerItem, Tilt } from "@/components/ScrollEffects";
import { LINKS } from "@/lib/brand";

import kickIcon from "../assets/kick.png";
import fbIcon from "../assets/facebook.png";
import xIcon from "../assets/twitter.png";

const SocialsSection = () => {
  const [kickFollowers, setKickFollowers] = useState(0);
  const [twitterFollowers] = useState(22000);
  const [facebookFollowers] = useState(111000);

  const formatFollowers = (num: number) => {
    if (!num || isNaN(num)) return 0;

    const value = Number(num);

    if (value < 1000) return Math.floor(value / 100) * 100;
    if (value < 1000000) return Math.floor(value / 1000) * 1000;

    return Math.floor(value / 1000000) * 1000000;
  };

  useEffect(() => {
    const fetchKick = async () => {
      try {
        const res = await fetch(LINKS.kickApi);
        const data = await res.json();

        setKickFollowers(
          data.followers_count ? formatFollowers(data.followers_count) : 0
        );
      } catch {
        setKickFollowers(0);
      }
    };

    fetchKick();
  }, []);

  const socialLinks = [
    {
      name: "Kick",
      url: LINKS.kick,
      description: "Live streams",
      followers: kickFollowers,
      color: "from-[#52fd18] to-green-700",
      label: "Followers",
      icon: kickIcon,
    },
    {
      name: "Facebook",
      url: LINKS.facebook,
      description: "Community updates",
      followers: facebookFollowers,
      color: "from-[#1877F2] to-blue-800",
      label: "Followers",
      icon: fbIcon,
    },
    {
      name: "X",
      url: LINKS.x,
      description: "Latest news",
      followers: twitterFollowers,
      color: "from-zinc-200 to-zinc-700",
      label: "Followers",
      icon: xIcon,
    },
  ];

  return (
    <section
      id="socials"
      className="relative overflow-hidden bg-[#050608] px-4 pb-10 pt-14 text-white md:px-6 md:pb-12 md:pt-16"
    >
      {/* Background */}
      <div className="pointer-events-none absolute inset-0"><div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(142,9,50,0.13),transparent_32%),linear-gradient(180deg,#050608_0%,#050608_45%,#050608_100%)]" /><div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(142,9,50,0.13),transparent_32%),linear-gradient(180deg,#050608_0%,#050608_48%,#000_100%)]" />
        <div className="absolute left-1/2 top-[-16rem] h-[28rem] w-[50rem] -translate-x-1/2 rounded-full bg-purple-950/28 blur-[120px]" />
        <div className="absolute right-[-8rem] bottom-[-10rem] h-[24rem] w-[24rem] rounded-full bg-cyan-950/10 blur-[105px]" />
        <div className="absolute inset-0 opacity-[0.025] [background-image:linear-gradient(rgba(255,255,255,.55)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.55)_1px,transparent_1px)] [background-size:44px_44px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.55)_55%,rgba(0,0,0,0.95)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-[#050608]" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Header */}
        <Stagger className="mx-auto mb-8 max-w-2xl text-center" amount={0.5}>
          <StaggerItem className="mb-3 inline-flex items-center gap-2 rounded-full border border-purple-300/15 bg-white/[0.025] px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.22em] text-purple-100/65 backdrop-blur-xl">
            <Sparkles className="h-3 w-3 text-cyan-200/80" />
            Official Socials
          </StaggerItem>

          <StaggerItem>
          <h2 className="text-3xl font-black uppercase tracking-[-0.06em] md:text-5xl">
            <span className="text-white">Stay </span>
            <span className="bg-gradient-to-r from-cyan-100 via-white to-purple-300 bg-clip-text text-transparent">
              Connected
            </span>
          </h2>
          </StaggerItem>

          <StaggerItem>
          <p className="mx-auto mt-2 max-w-xl text-xs font-medium leading-relaxed text-white/40 md:text-sm">
            Follow XHARRY for streams, updates, highlights, and community
            drops.
          </p>
          </StaggerItem>
        </Stagger>

        {/* Compact Cards */}
        <Stagger className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" stagger={0.12}>
          {socialLinks.map((social) => (
            <StaggerItem key={social.name}>
            <Tilt className="rounded-2xl">
            <Card
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-black/35 p-0 text-white backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-purple-300/25 hover:bg-white/[0.045]"
            >
              <div className="pointer-events-none absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_0%,rgba(142,9,50,0.26),transparent_50%)]" />
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent" />
              </div>

              <div className="relative z-10 flex items-center gap-3 p-3.5">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${social.color} shadow-[0_0_20px_rgba(0,0,0,0.45)] transition duration-300 group-hover:scale-105`}
                >
                  <img
                    src={social.icon}
                    alt={social.name}
                    className="h-6 w-6 object-contain"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-base font-black tracking-[-0.03em] text-white">
                      {social.name}
                    </h3>

                    <a
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/10 bg-black/45 text-white/45 transition hover:border-purple-300/35 hover:bg-purple-500/10 hover:text-white"
                      aria-label={`Open ${social.name}`}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  <p className="mt-0.5 truncate text-[11px] font-medium text-white/35">
                    {social.description}
                  </p>

                  <div className="mt-2 flex items-end justify-between gap-2">
                    <div>
                      <p className="text-[8px] font-black uppercase tracking-[0.16em] text-white/25">
                        {social.label}
                      </p>

                      <div className="text-lg font-black leading-none text-white">
                        {social.followers > 0 ? (
                          <>
                            <AnimatedNumber
                              end={social.followers}
                              duration={1400}
                              separator=","
                            />
                            <span className="ml-0.5 text-xs text-purple-200/80">
                              +
                            </span>
                          </>
                        ) : (
                          <span className="text-white/30">N/A</span>
                        )}
                      </div>
                    </div>

                    <Button
                      asChild
                      size="sm"
                      className="h-8 rounded-lg border border-purple-300/15 bg-purple-500/10 px-3 text-[10px] font-black uppercase tracking-[0.12em] text-white transition hover:bg-purple-500/70"
                    >
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Follow
                      </a>
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
            </Tilt>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
};

export default SocialsSection;