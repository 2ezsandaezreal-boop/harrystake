import { useEffect, useState } from "react";
import "./Loader.css";
import { BrandMark, Wordmark } from "@/components/BrandLogo";

type LoaderProps = {
  isLeaving?: boolean;
};

const messages = [
  "Shuffling the cards...",
  "Counting the chips...",
  "Checking the odds...",
];

const Loader = ({ isLeaving = false }: LoaderProps) => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setMessageIndex((prevIndex) => (prevIndex + 1) % messages.length);
    }, 1800);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <div
      className={`fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-[#050608] text-white transition-all duration-700 ease-out ${
        isLeaving
          ? "pointer-events-none opacity-0 scale-[1.03]"
          : "opacity-100 scale-100"
      }`}
    >
      {/* Background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(120,128,142,0.22),transparent_32%),linear-gradient(180deg,#050608_0%,#050608_48%,#000_100%)]" />
        <div className="absolute left-1/2 top-1/2 h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-950/30 blur-[110px]" />
        <div className="absolute inset-0 opacity-[0.025] [background-image:linear-gradient(rgba(255,255,255,.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.6)_1px,transparent_1px)] [background-size:44px_44px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.38)_58%,rgba(0,0,0,0.92)_100%)]" />
      </div>

      {/* Loader Card */}
      <div
        className={`relative z-10 flex w-full max-w-sm flex-col items-center px-6 text-center transition-all duration-700 ease-out ${
          isLeaving ? "-translate-y-4 opacity-0" : "translate-y-0 opacity-100"
        }`}
      >
        <div className="mb-4 inline-flex items-center rounded-full border border-violet-300/20 bg-white/[0.04] px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.24em] text-violet-100/70 backdrop-blur-xl">
          Loading
        </div>

        <div className="mb-2 flex items-center gap-3">
          <BrandMark className="h-10 w-10" />
          <Wordmark className="text-3xl" />
        </div>

        <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
          <div className="absolute inset-4 rounded-full bg-violet-500/10 blur-3xl" />

          <img
            src="/ghoul-logo.png"
            alt=""
            className="loader-logo relative z-10 h-full w-full rounded-full object-cover ring-1 ring-white/15 drop-shadow-[0_0_35px_rgba(205,212,224,0.24)]"
            loading="eager"
            decoding="sync"
          />
        </div>

        <div className="mt-2 w-full max-w-[290px]">
          <div className="loader-progress-track">
            <div className="loader-progress-bar" />
          </div>

          <div className="mt-4 min-h-[28px]">
            <p
              key={messageIndex}
              className="loader-message text-sm font-black uppercase tracking-[0.14em] text-white/75 sm:text-base"
            >
              {messages[messageIndex]}
            </p>
          </div>

          <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-violet-200/40">
            Preparing your experience
          </p>
        </div>
      </div>
    </div>
  );
};

export default Loader;