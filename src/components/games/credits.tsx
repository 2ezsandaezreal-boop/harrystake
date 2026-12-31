import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

// Play credits shared by every demo game. Not real money; kept in this browser only.
export const START_CREDITS = 1000;
const STORAGE_KEY = "xharry-play-credits";

type Credits = {
  credits: number;
  take: (amount: number) => boolean;
  add: (amount: number) => void;
  refill: () => void;
};

const CreditsContext = createContext<Credits | null>(null);

const readStored = () => {
  try {
    const value = Number(window.localStorage.getItem(STORAGE_KEY));
    return Number.isFinite(value) && value > 0 ? value : START_CREDITS;
  } catch {
    return START_CREDITS;
  }
};

export const CreditsProvider = ({ children }: { children: ReactNode }) => {
  const [credits, setCredits] = useState(readStored);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(credits));
    } catch {
      // Storage blocked (private mode etc.) — credits just reset on reload.
    }
  }, [credits]);

  const take = (amount: number) => {
    if (credits < amount) return false;
    setCredits((c) => c - amount);
    return true;
  };

  const add = (amount: number) => setCredits((c) => c + amount);
  const refill = () => setCredits(START_CREDITS);

  return <CreditsContext.Provider value={{ credits, take, add, refill }}>{children}</CreditsContext.Provider>;
};

export const useCredits = () => {
  const ctx = useContext(CreditsContext);
  if (!ctx) throw new Error("useCredits must be used inside CreditsProvider");
  return ctx;
};
