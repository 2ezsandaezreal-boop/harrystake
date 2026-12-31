import { useEffect, useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { PageReadyContext } from "@/hooks/use-page-ready";
import { useDaytime } from "@/hooks/use-daytime";

import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Loader from "@/components/Loader";

const queryClient = new QueryClient();

// Loader stays until the page has loaded, but never shorter than MIN (no flash) or longer than MAX.
const LOADER_MIN_DURATION = 1200;
const LOADER_MAX_DURATION = 3500;
const TRANSITION_DURATION = 700;

const App = () => {
  const [showLoader, setShowLoader] = useState(true);
  const [isLeavingLoader, setIsLeavingLoader] = useState(false);
  const [showMainPage, setShowMainPage] = useState(false);
  useDaytime();

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    document.body.classList.add("no-scroll");
    document.documentElement.classList.add("no-scroll");

    const startedAt = performance.now();
    let finished = false;
    let removeLoaderTimer: number | undefined;

    const finishLoader = () => {
      if (finished) return;
      finished = true;
      setIsLeavingLoader(true);
      setShowMainPage(true);

      removeLoaderTimer = window.setTimeout(() => {
        setShowLoader(false);
        document.body.classList.remove("no-scroll");
        document.documentElement.classList.remove("no-scroll");
      }, TRANSITION_DURATION);
    };

    let minTimer: number | undefined;
    const onLoad = () => {
      const remaining = LOADER_MIN_DURATION - (performance.now() - startedAt);
      minTimer = window.setTimeout(finishLoader, Math.max(remaining, 0));
    };

    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });

    const maxTimer = window.setTimeout(finishLoader, LOADER_MAX_DURATION);

    return () => {
      window.removeEventListener("load", onLoad);
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
      window.clearTimeout(removeLoaderTimer);
      document.body.classList.remove("no-scroll");
      document.documentElement.classList.remove("no-scroll");
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BrowserRouter>
          <Toaster />
          <Sonner position="top-right" duration={1000} />

          <div
            className={`relative transition-opacity duration-700 ease-out ${
              showMainPage ? "opacity-100" : "opacity-0"
            }`}
          >
            {/* reducedMotion="user" drops movement for visitors who ask their OS for less motion. */}
            <MotionConfig reducedMotion="user">
              <PageReadyContext.Provider value={showMainPage}>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </PageReadyContext.Provider>
            </MotionConfig>
          </div>

          {showLoader && <Loader isLeaving={isLeavingLoader} />}
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;