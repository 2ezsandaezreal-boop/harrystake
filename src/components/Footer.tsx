import { useEffect, useState } from "react";
import { BrandMark, Wordmark } from "@/components/BrandLogo";
import { BRAND } from "@/lib/brand";
import { hasActivePrediction } from "@/lib/winners2";
import { Stagger, StaggerItem } from "@/components/ScrollEffects";
import {
  ShieldAlert,
  Twitch,
  Home,
  CalendarDays,
  BarChart3,
  Trophy,
} from "lucide-react";

const Footer = () => {
  const [showPredictions, setShowPredictions] = useState<boolean>(true);

  useEffect(() => {
    const checkPredictions = async () => {
      try {
        const hasActive = await hasActivePrediction();
        setShowPredictions(hasActive);
      } catch {
        setShowPredictions(false);
      }
    };

    checkPredictions();
  }, []);

  const quickLinks = [
    {
      label: "Home",
      href: "#home",
      icon: Home,
    },
    {
      label: "Stream",
      href: "#stream",
      icon: Twitch,
    },
    {
      label: "Events",
      href: "#events",
      icon: CalendarDays,
    },
    {
      label: "Leaderboards",
      href: "#leaderboards",
      icon: Trophy,
    },
    ...(showPredictions
      ? [
          {
            label: "Predictions",
            href: "#predictions",
            icon: BarChart3,
          },
        ]
      : []),
  ];

  return (
    <footer className="relative overflow-hidden bg-[#050608] px-4 pb-6 pt-6 text-white md:px-6">
      {/* Clean Premium Background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#050608_0%,#050608_38%,#050608_100%)]" />

        <div className="absolute left-1/2 top-[-9rem] h-[18rem] w-[34rem] -translate-x-1/2 rounded-full bg-violet-950/16 blur-[95px]" />
        <div className="absolute right-[-10rem] bottom-[-9rem] h-[18rem] w-[18rem] rounded-full bg-cyan-950/8 blur-[90px]" />

        <div className="absolute inset-0 opacity-[0.018] [background-image:linear-gradient(rgba(255,255,255,.7)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.7)_1px,transparent_1px)] [background-size:42px_42px]" />

        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/8 to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.35)_58%,rgba(0,0,0,0.82)_100%)]" />
      </div>

      <div className="relative  mx-auto max-w-6xl">
        {/* Main Footer Row */}
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] px-4 py-5 shadow-[0_18px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl md:px-5">
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.045),transparent_36%,rgba(170,178,192,0.045))]" />

          <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            {/* Brand */}
            <div className="flex items-center justify-center gap-3 md:justify-start">
              <BrandMark className="h-10 w-10 shrink-0 drop-shadow-[0_0_24px_rgba(170,178,192,0.25)]" />

              <div className="text-center md:text-left">
                <Wordmark className="text-xl" />
                <p className="text-[11px] font-medium text-white/38">
                  {BRAND.tagline}
                </p>
              </div>
            </div>

            {/* Links */}
            <Stagger className="flex flex-wrap items-center justify-center gap-2" stagger={0.06}>
              {quickLinks.map((link) => {
                const Icon = link.icon;

                return (
                  <StaggerItem key={link.href} whileHover={{ y: -2 }}>
                  <a
                    href={link.href}
                    className="group inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/25 px-3 py-2 text-[11px] font-bold text-white/45 transition hover:border-violet-300/25 hover:bg-violet-500/10 hover:text-white"
                  >
                    <Icon className="h-3.5 w-3.5 text-violet-200/45 transition group-hover:text-cyan-100" />
                    {link.label}
                  </a>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </div>
        </div>

        {/* Disclaimer + Copyright */}
        <div className="mt-3 flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/[0.018] px-4 py-3 text-center backdrop-blur-xl md:flex-row md:items-center md:justify-between md:text-left">
          <div className="flex items-center justify-center gap-2 text-[11px] font-medium text-white/34 md:justify-start">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-violet-200/45" />
            <span>
              18+ only. Gamble responsibly. Terms apply to all promotions.
            </span>
          </div>

          <p className="text-[11px] font-medium text-white/34">
            © {new Date().getFullYear()}{" "}
            <span className="font-black text-white/65">{BRAND.name}</span>. All rights
            reserved.{" "}
            <span className="font-black text-cyan-100/75">
              Use code {BRAND.code}.
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;