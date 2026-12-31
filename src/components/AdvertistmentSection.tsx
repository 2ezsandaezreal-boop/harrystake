import { useEffect, useState } from "react";
import { X, ExternalLink, Images } from "lucide-react";

import ArcaneLogo from "../assets/arcaneesport.avif";
import BannerImage from "../assets/arcane-banner.avif";
import Gallery1 from "../assets/gallery1.avif";
import Gallery2 from "../assets/gallery2.avif";
import Gallery3 from "../assets/gallery3.avif";
import Gallery4 from "../assets/gallery4.avif";

import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";

const AdvertisementSection = () => {
  const [isVisible, setIsVisible] = useState(true);
  const [isAnimatingIn, setIsAnimatingIn] = useState(false);
  const [index, setIndex] = useState(-1);

  const images = [
    { src: Gallery1 },
    { src: Gallery2 },
    { src: Gallery3 },
    { src: Gallery4 },
  ];

  useEffect(() => {
    if (!isVisible) return;

    const showTimer = window.setTimeout(() => {
      setIsAnimatingIn(true);
    }, 50);

    return () => window.clearTimeout(showTimer);
  }, [isVisible]);

  const handleCloseAd = () => {
    setIsAnimatingIn(false);

    window.setTimeout(() => {
      setIsVisible(false);
    }, 300);

    window.setTimeout(() => {
      setIsVisible(true);
    }, 20000);
  };

  return (
    <>
      {isVisible && (
        <div
          className={`fixed bottom-3 left-3 z-[9000] w-[285px] overflow-hidden rounded-2xl border border-violet-300/20 bg-[#050608]/95 text-white shadow-[0_18px_70px_rgba(0,0,0,0.75),0_0_35px_rgba(120,128,142,0.25)] backdrop-blur-2xl transition-all duration-500 ease-out sm:bottom-4 sm:left-4 sm:w-[320px] ${
            isAnimatingIn
              ? "translate-y-0 scale-100 opacity-100"
              : "translate-y-6 scale-[0.96] opacity-0"
          }`}
        >
          {/* Background Glow */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(170,178,192,0.18),transparent_44%)]" />
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-200/50 to-transparent" />
          </div>

          {/* Close Button */}
          <button
            type="button"
            onClick={handleCloseAd}
            className="absolute right-2 top-2 z-20 inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-black/70 text-white/55 transition hover:bg-white/10 hover:text-white"
            aria-label="Close ad"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="relative z-10 p-2.5 sm:p-3">
            {/* Sponsored Label */}
            <div className="mb-2 inline-flex items-center rounded-full border border-violet-300/20 bg-violet-500/10 px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.18em] text-violet-100/70">
              Sponsored
            </div>

            {/* Banner */}
            <a
              href="https://www.facebook.com/arcaneesportscafe1"
              target="_blank"
              rel="noopener noreferrer"
              className="group block overflow-hidden rounded-xl border border-white/10 bg-black"
            >
              <img
                src={BannerImage}
                alt="Arcane Esports Café Banner"
                className="h-20 w-full object-cover transition duration-300 group-hover:scale-105 sm:h-28"
              />
            </a>

            {/* Info */}
            <div className="mt-2.5 flex items-start gap-2.5 sm:mt-3 sm:gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-violet-300/20 bg-black sm:h-11 sm:w-11">
                <img
                  src={ArcaneLogo}
                  alt="Arcane Esports Café"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="min-w-0 flex-1 pr-7">
                <h3 className="truncate text-xs font-black uppercase tracking-[-0.03em] text-white sm:text-sm">
                  Arcane Esports Café
                </h3>

                <p className="mt-0.5 text-[10px] font-medium leading-snug text-white/45 sm:text-[11px]">
                  Your new home for gaming.
                </p>
              </div>
            </div>

            {/* Mini Gallery */}
            <div className="mt-2.5 grid grid-cols-4 gap-1.5 sm:mt-3">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setIndex(idx)}
                  className="group overflow-hidden rounded-lg border border-white/10 bg-black"
                >
                  <img
                    src={img.src}
                    alt={`Arcane Esports Gallery ${idx + 1}`}
                    className="h-10 w-full object-cover transition duration-300 group-hover:scale-110 sm:h-12"
                  />
                </button>
              ))}
            </div>

            {/* Actions */}
            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:mt-3">
              <button
                type="button"
                onClick={() => setIndex(0)}
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] text-[9px] font-black uppercase tracking-[0.12em] text-white/75 transition hover:bg-white/[0.08] hover:text-white sm:h-9 sm:text-[10px]"
              >
                <Images className="h-3.5 w-3.5" />
                Gallery
              </button>

              <a
                href="https://www.facebook.com/arcaneesportscafe1"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-xl border border-violet-300/20 bg-violet-500/20 text-[9px] font-black uppercase tracking-[0.12em] text-white transition hover:bg-violet-500/70 sm:h-9 sm:text-[10px]"
              >
                Visit
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      <Lightbox
        open={index >= 0}
        close={() => setIndex(-1)}
        index={index}
        slides={images}
        plugins={[Zoom]}
      />
    </>
  );
};

export default AdvertisementSection;