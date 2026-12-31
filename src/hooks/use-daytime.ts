import { useEffect, useState } from "react";

export type Daytime = "dawn" | "day" | "dusk" | "night";

// Based on the visitor's local clock.
export function getDaytime(date = new Date()): Daytime {
  const hour = date.getHours();
  if (hour >= 5 && hour < 8) return "dawn";
  if (hour >= 8 && hour < 17) return "day";
  if (hour >= 17 && hour < 20) return "dusk";
  return "night";
}

// Writes the period to <html data-daytime="..."> so CSS can theme the background,
// and re-checks every minute so an open tab follows the clock.
export function useDaytime(): Daytime {
  const [daytime, setDaytime] = useState<Daytime>(() => getDaytime());

  useEffect(() => {
    const id = window.setInterval(() => setDaytime(getDaytime()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.daytime = daytime;
  }, [daytime]);

  return daytime;
}
