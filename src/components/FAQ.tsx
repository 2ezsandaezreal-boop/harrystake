import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  X,
  MessageCircle,
  HelpCircle,
  CreditCard,
  Wallet,
  ExternalLink,
  Sparkles,
} from "lucide-react";

import GCashLogo from "@/assets/gcash.avif";
import BDOLogo from "@/assets/bdo.avif";

const FloatingFAQ = () => {
  const [open, setOpen] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);

  useEffect(() => {
    if (!open) return;

    const timer = window.setTimeout(() => {
      setAnimateIn(true);
    }, 50);

    return () => window.clearTimeout(timer);
  }, [open]);

  const handleOpen = () => {
    setOpen(true);
    setAnimateIn(false);
  };

  const handleClose = () => {
    setAnimateIn(false);

    window.setTimeout(() => {
      setOpen(false);
    }, 250);
  };

  return (
    <>
      {/* Floating Button */}
      {!open && (
        <button
          type="button"
          onClick={handleOpen}
          className="fixed bottom-4 right-4 z-[9000] group flex h-14 w-14 items-center justify-center rounded-full border border-violet-300/25 bg-[#050608]/95 text-white shadow-[0_18px_55px_rgba(0,0,0,0.7),0_0_30px_rgba(170,178,192,0.25)] backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-violet-300/45 hover:bg-violet-600 sm:bottom-6 sm:right-6"
          aria-label="Open FAQ"
        >
          <div className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_0%,rgba(205,212,224,0.45),transparent_55%)] opacity-80" />
          <MessageCircle className="relative z-10 h-6 w-6 transition duration-300 group-hover:scale-110" />

          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border border-black bg-cyan-300 text-[9px] font-black text-black">
            ?
          </span>
        </button>
      )}

      {/* FAQ Popup */}
      {open && (
        <div
          className={`fixed bottom-4 right-4 z-[9000] w-[calc(100%-2rem)] max-w-[420px] overflow-hidden rounded-2xl border border-violet-300/20 bg-[#050608]/95 text-white shadow-[0_22px_80px_rgba(0,0,0,0.78),0_0_40px_rgba(120,128,142,0.22)] backdrop-blur-2xl transition-all duration-300 ease-out sm:bottom-6 sm:right-6 ${
            animateIn
              ? "translate-y-0 scale-100 opacity-100"
              : "translate-y-5 scale-[0.96] opacity-0"
          }`}
        >
          {/* Background */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(170,178,192,0.2),transparent_44%)]" />
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-200/55 to-transparent" />
            <div className="absolute inset-0 opacity-[0.025] [background-image:linear-gradient(rgba(255,255,255,.7)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.7)_1px,transparent_1px)] [background-size:36px_36px]" />
          </div>

          {/* Header */}
          <div className="relative z-10 flex items-center justify-between border-b border-white/10 bg-white/[0.035] px-4 py-3.5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-300/20 bg-violet-500/15 text-cyan-100">
                <HelpCircle className="h-5 w-5" />
              </div>

              <div>
                <div className="mb-0.5 inline-flex items-center gap-1.5 text-[8px] font-black uppercase tracking-[0.2em] text-violet-100/50">
                  <Sparkles className="h-3 w-3" />
                  Help Center
                </div>

                <h3 className="text-base font-black uppercase tracking-[-0.03em] text-white">
                  FAQ
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-black/55 text-white/55 transition hover:bg-white/10 hover:text-white"
              aria-label="Close FAQ"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Content */}
          <div className="relative z-10 max-h-[70vh] overflow-y-auto p-3.5 sm:max-h-[72vh]">
            <Accordion type="single" collapsible className="space-y-2">
              {/* How to Register */}
              <AccordionItem
                value="register"
                className="overflow-hidden rounded-xl border border-white/10 bg-black/35 px-3"
              >
                <AccordionTrigger className="py-3 text-left text-xs font-black uppercase tracking-[0.04em] text-white hover:no-underline">
                  <span className="flex items-center gap-2">
                    <MessageCircle className="h-4 w-4 text-cyan-100/80" />
                    How to Register with XHARRY Code?
                  </span>
                </AccordionTrigger>

                <AccordionContent className="pb-4 text-xs leading-relaxed text-white/55">
                  <ol className="list-decimal space-y-2 pl-4">
                    <li>
                      Go to{" "}
                      <a
                        href="https://stake.games/?offer=xharry&c=XHARRY"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-black text-cyan-100 underline underline-offset-4 hover:text-white"
                      >
                        stake.games/xharry
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </li>

                    <li>
                      Click <span className="font-black text-white">Register</span>.
                    </li>

                    <li>
                      Make sure the referral code field shows{" "}
                      <span className="font-black text-violet-200">XHARRY</span>.
                    </li>

                    <li>Complete the registration form and confirm your email.</li>

                    <li>
                      Message{" "}
                      <a
                        href="https://www.facebook.com/xharry"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-black text-cyan-100 underline underline-offset-4 hover:text-white"
                      >
                        XHARRY’s Facebook Page
                        <ExternalLink className="h-3 w-3" />
                      </a>{" "}
                      and send a screenshot of your account with the XHARRY code.
                    </li>
                  </ol>
                </AccordionContent>
              </AccordionItem>

              {/* How to Cash In */}
              <AccordionItem
                value="cashin"
                className="overflow-hidden rounded-xl border border-white/10 bg-black/35 px-3"
              >
                <AccordionTrigger className="py-3 text-left text-xs font-black uppercase tracking-[0.04em] text-white hover:no-underline">
                  <span className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-violet-200/85" />
                    How to Cash In?
                  </span>
                </AccordionTrigger>

                <AccordionContent className="pb-4 text-xs leading-relaxed text-white/55">
                  <div className="space-y-3">
                    <p>
                      Message us on{" "}
                      <a
                        href="https://www.facebook.com/xharry"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-black text-cyan-100 underline underline-offset-4 hover:text-white"
                      >
                        XHARRY’s Facebook Page
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      .
                    </p>

                    <div className="rounded-xl border border-violet-300/15 bg-violet-500/10 p-3">
                      <ul className="list-disc space-y-2 pl-4 text-white/50">
                        <li>
                          Use code{" "}
                          <span className="font-black text-violet-200">
                            XHARRY
                          </span>{" "}
                          and send a screenshot.
                        </li>

                        <li>
                          Verification must be{" "}
                          <span className="font-black text-emerald-300">
                            Level 2 or higher
                          </span>
                          .
                        </li>
                      </ul>
                    </div>

                    <div>
                      <p className="mb-2 text-[10px] font-black uppercase tracking-[0.16em] text-white/35">
                        Accepted Payments
                      </p>

                      <div className="flex items-center gap-2">
                        <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white">
                          <img
                            src={GCashLogo}
                            alt="GCash"
                            className="h-full w-full object-contain p-1"
                          />
                        </div>

                        <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white">
                          <img
                            src={BDOLogo}
                            alt="BDO"
                            className="h-full w-full object-contain p-1"
                          />
                        </div>
                      </div>
                    </div>

                    <p>
                      After payment, send a screenshot of your wallet and your
                      wallet address for transfer.
                    </p>

                    <div className="inline-flex rounded-full border border-emerald-300/20 bg-emerald-400/10 px-3 py-1.5 text-[11px] font-black text-emerald-300">
                      Minimum cash in: ₱300.00
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              {/* Minimum Deposit */}
              <AccordionItem
                value="deposit"
                className="overflow-hidden rounded-xl border border-white/10 bg-black/35 px-3"
              >
                <AccordionTrigger className="py-3 text-left text-xs font-black uppercase tracking-[0.04em] text-white hover:no-underline">
                  <span className="flex items-center gap-2">
                    <Wallet className="h-4 w-4 text-emerald-300/85" />
                    Minimum Deposit?
                  </span>
                </AccordionTrigger>

                <AccordionContent className="pb-4 text-xs text-white/55">
                  The minimum deposit is{" "}
                  <span className="font-black text-emerald-300">₱300</span>.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      )}
    </>
  );
};

export default FloatingFAQ;