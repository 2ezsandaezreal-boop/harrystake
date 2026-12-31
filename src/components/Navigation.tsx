import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Menu, Video, Wallet, X } from "lucide-react";
import { BrandMark, Wordmark } from "@/components/BrandLogo";
import { LINKS } from "@/lib/brand";
import { hasActivePrediction } from "@/lib/winners2";

const KICK_URL = LINKS.kick;
const KICK_API_URL = LINKS.kickApi;

const NAV_HEIGHT = 64;

// Same order as the sections on the page, so the active pill moves steadily while scrolling.
const navLinksBase = [
  "home",
  "leaderboards",
  "stream",
  "stake-tier-rewards",
  "join-stake",
  "games",
  "events",
  "predictions",
  "socials",
];

const navLabels: Record<string, string> = {
  "stake-tier-rewards": "Rewards",
  leaderboards: "Leaderboard",
};

const formatNavLabel = (label: string) =>
  navLabels[label] ??
  label
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

// Layout position (ignores transforms), so scroll-reveal offsets don't skew nav targets.
const getSectionTop = (section: HTMLElement) => {
  let top = 0;
  let element: HTMLElement | null = section;

  while (element) {
    top += element.offsetTop;
    element = element.offsetParent as HTMLElement | null;
  }

  return top;
};

const Navigation = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLive, setIsLive] = useState(false);
  const [viewers, setViewers] = useState<number | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [showPredictions, setShowPredictions] = useState(true);

  const clickScrollTimeout = useRef<number | null>(null);

  const navLinks = useMemo(() => {
    return showPredictions
      ? navLinksBase
      : navLinksBase.filter((link) => link !== "predictions");
  }, [showPredictions]);

  const handleCashInClick = () => {
    window.open(LINKS.messenger, "_blank", "noopener,noreferrer");
  };

  const scrollToSection = (sectionId: string) => {
    const section = document.getElementById(sectionId);
    if (!section) return;

    if (clickScrollTimeout.current) {
      window.clearTimeout(clickScrollTimeout.current);
    }

    setActiveSection(sectionId);
    setIsMenuOpen(false);

    const sectionTop = getSectionTop(section);
    const targetTop = Math.max(sectionTop - NAV_HEIGHT + 2, 0);

    window.scrollTo({
      top: targetTop,
      behavior: "smooth",
    });

    // This prevents active nav flickering while smooth scroll is still moving.
    clickScrollTimeout.current = window.setTimeout(() => {
      setActiveSection(sectionId);
      clickScrollTimeout.current = null;
    }, 700);
  };

  useEffect(() => {
    if (!isMenuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMenuOpen]);

  useEffect(() => {
    const checkPredictions = async () => {
      try {
        const hasActive = await hasActivePrediction();
        setShowPredictions(hasActive);
      } catch (error) {
        console.error("Error checking predictions", error);
        setShowPredictions(false);
      }
    };

    checkPredictions();
  }, []);

  useEffect(() => {
    let frameId: number | null = null;

    const updateNavState = () => {
      setIsScrolled(window.scrollY > 20);

      // Do not fight the clicked nav while smooth scrolling.
      if (clickScrollTimeout.current) return;

      const availableSections = navLinks
        .map((sectionId) => document.getElementById(sectionId))
        .filter(Boolean) as HTMLElement[];

      if (availableSections.length === 0) return;

      const scrollY = window.scrollY;
      const pageHeight = document.documentElement.scrollHeight;
      const viewportHeight = window.innerHeight;

      const isAtTop = scrollY <= 8;
      const isAtBottom = scrollY + viewportHeight >= pageHeight - 8;

      if (isAtTop && navLinks.includes("home")) {
        setActiveSection("home");
        return;
      }

      if (isAtBottom && navLinks.includes("socials")) {
        setActiveSection("socials");
        return;
      }

      // This line decides what section is currently active.
      // Bigger value = activates lower sections earlier.
      // Smaller value = waits until section is closer to top.
      const marker = scrollY + NAV_HEIGHT + 80;

      let closestSection = availableSections[0].id;
      let closestDistance = Infinity;

      availableSections.forEach((section) => {
        const sectionTop = getSectionTop(section);
        const sectionBottom = sectionTop + section.offsetHeight;

        const isMarkerInside = marker >= sectionTop && marker < sectionBottom;

        if (isMarkerInside) {
          closestSection = section.id;
          closestDistance = 0;
          return;
        }

        const distance = Math.abs(marker - sectionTop);

        if (distance < closestDistance) {
          closestDistance = distance;
          closestSection = section.id;
        }
      });

      setActiveSection(closestSection);
    };

    const handleScrollOrResize = () => {
      if (frameId) return;

      frameId = window.requestAnimationFrame(() => {
        updateNavState();
        frameId = null;
      });
    };

    updateNavState();

    window.addEventListener("scroll", handleScrollOrResize, { passive: true });
    window.addEventListener("resize", handleScrollOrResize);

    return () => {
      if (frameId) {
        window.cancelAnimationFrame(frameId);
      }

      if (clickScrollTimeout.current) {
        window.clearTimeout(clickScrollTimeout.current);
      }

      window.removeEventListener("scroll", handleScrollOrResize);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [navLinks]);

  useEffect(() => {
    const checkLiveStatus = async () => {
      try {
        const response = await fetch(KICK_API_URL);
        const data = await response.json();

        const live = Boolean(data?.livestream?.is_live);
        const viewerCount = Number(data?.livestream?.viewer_count || 0);

        setIsLive(live);
        setViewers(live ? viewerCount : null);
      } catch (error) {
        console.error("Error checking stream status", error);
        setIsLive(false);
        setViewers(null);
      }
    };

    checkLiveStatus();

    const interval = window.setInterval(checkLiveStatus, 60000);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <nav
      className={`fixed left-0 right-0 top-0 z-[9999] transition-colors duration-300 ${
        isScrolled
          ? "border-b border-white/10 bg-[#050608]/85 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <button
          type="button"
          onClick={() => scrollToSection("home")}
          className="group flex items-center gap-2"
          aria-label="Back to top"
        >
          <BrandMark className="h-9 w-9 transition-transform duration-300 group-hover:rotate-[-6deg] group-hover:scale-105" />

          <Wordmark className="hidden text-lg sm:block" />
        </button>

        <div className="hidden items-center rounded-full border border-white/10 bg-white/[0.04] p-1 shadow-[0_10px_40px_rgba(0,0,0,0.35)] lg:flex">
          {navLinks.map((section) => {
            const isActive = activeSection === section;

            return (
              <button
                key={section}
                type="button"
                onClick={() => scrollToSection(section)}
                aria-current={isActive ? "location" : undefined}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300 ${
                  isActive
                    ? "bg-crimson-100 text-black shadow-[0_0_22px_rgba(205,212,224,0.35)]"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                {formatNavLabel(section)}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <a
            href={KICK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:block"
          >
            <Button
              size="sm"
              variant="outline"
              className={`gap-2 rounded-full border-white/15 bg-white/5 text-white hover:bg-white/10 ${
                isLive ? "border-green-400/50 text-green-300" : "text-white/60"
              }`}
            >
              <Video className="h-4 w-4" />

              {isLive
                ? `Live${viewers !== null ? ` · ${viewers}` : ""}`
                : "Offline"}
            </Button>
          </a>

          <Button
            size="sm"
            onClick={handleCashInClick}
            className="gap-2 rounded-full bg-white text-black hover:bg-white/90"
          >
            <Wallet className="h-4 w-4" />
            <span className="hidden sm:inline">Cash In</span>
          </Button>

          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className="rounded-full border border-white/10 bg-white/5 p-2 text-white transition hover:bg-white/10 lg:hidden"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-nav"
          >
            {isMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div id="mobile-nav" className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-white/10 bg-black/95 px-4 py-4 shadow-2xl backdrop-blur-xl lg:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((section) => {
              const isActive = activeSection === section;

              return (
                <button
                  key={section}
                  type="button"
                  onClick={() => scrollToSection(section)}
                  aria-current={isActive ? "location" : undefined}
                  className={`rounded-xl px-4 py-3 text-left text-sm font-semibold transition-all duration-300 ${
                    isActive
                      ? "bg-crimson-100 text-black"
                      : "text-white/75 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {formatNavLabel(section)}
                </button>
              );
            })}

            <a
              href={KICK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2"
            >
              <Button
                size="sm"
                variant="outline"
                className={`w-full justify-center gap-2 rounded-full border-white/15 bg-white/5 text-white hover:bg-white/10 ${
                  isLive
                    ? "border-green-400/50 text-green-300"
                    : "text-white/60"
                }`}
              >
                <Video className="h-4 w-4" />

                {isLive
                  ? `Live${viewers !== null ? ` · ${viewers}` : ""}`
                  : "Offline"}
              </Button>
            </a>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navigation;