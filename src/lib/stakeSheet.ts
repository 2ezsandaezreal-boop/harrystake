// $10,000 USD OnlyOnStake leaderboard, served by the Google Apps Script web app
// in apps-script/StakeLeaderboard.gs (the Stake token stays inside the script).

// Optional snapshot written by `npm run stake:fetch`; the build still works without it.
const snapshotModules = import.meta.glob<{
  updatedAt: string | null;
  players: StakeSheetPlayer[];
}>("/src/data/stakeLeaderboard.json", { eager: true, import: "default" });

const stakeSnapshot = Object.values(snapshotModules)[0] ?? {
  updatedAt: null,
  players: [],
};

// Paste the Apps Script "Web app" /exec URL here, or set VITE_STAKE_LEADERBOARD_URL.
const LEADERBOARD_URL: string =
  import.meta.env.VITE_STAKE_LEADERBOARD_URL ||
  "https://script.google.com/macros/s/AKfycbyvc0qUze9w7-jmR-UXNkQolAf8qzLZ994AIsHNaJvWT-9IHqL7hH0hrRHZbOkOqYv_/exec";

export const STAKE_EVENT = {
  title: "$10,000 USD OnlyOnStake Leaderboard",
  totalPrize: 10000,
  // Philippines time; the Apps Script response overrides these when present.
  startDate: "2026-12-28T00:00:00+08:00",
  endDate: "2027-01-27T23:59:59+08:00",
  distribution: [
    { place: 1, amount: "$4400" },
    { place: 2, amount: "$2200" },
    { place: 3, amount: "$1200" },
    { place: 4, amount: "$700" },
    { place: 5, amount: "$500" },
    { place: 6, amount: "$200" },
    { place: 7, amount: "$200" },
    { place: 8, amount: "$200" },
    { place: 9, amount: "$200" },
    { place: 10, amount: "$200" },
  ],
} as const;

// TEMPORARY: hard-coded data shown instead of fetching (no Supabase / Apps Script).
// Refresh it with `npm run stake:fetch`, which rewrites src/data/stakeLeaderboard.json.
export const HARDCODED_PLAYERS: StakeSheetPlayer[] = stakeSnapshot.players;

export const HARDCODED_UPDATED_AT: string | null = stakeSnapshot.updatedAt;

// The iPhone 18 Pro Max raffle is hidden for now; its IPhoneShowcase visual
// is still in StakeLeaderboard.tsx if it comes back.
export const STAKE_RAFFLES = [
  {
    kind: "event",
    title: "$50k Wager Event",
    requirement: "Reach $50k wager = ₱25k Buy Bonus",
    ticketLabel: "Wager Reward",
    prize: "₱25,000",
    badge: "🔥 Hit $50k",
  },
  {
    kind: "event",
    title: "$20k Wager Event",
    requirement: "Reach $20k wager = ₱10k Buy Bonus",
    ticketLabel: "Wager Reward",
    prize: "₱10,000",
    badge: "⚡ Hit $20k",
  },
  {
    kind: "raffle",
    title: "$1k Wager Raffle (15 winners)",
    requirement: "Reach $1k wager = entry for $3k Buy Bonus Raffle",
    ticketLabel: "Raffle Ticket",
    prize: "$3,000",
    badge: "🎉 15 Winners",
  },
] as const;

export type StakeRaffle = (typeof STAKE_RAFFLES)[number];

export function getHardcodedStakeLeaderboard(): StakeSheetResponse {
  return {
    startDate: STAKE_EVENT.startDate,
    endDate: STAKE_EVENT.endDate,
    updatedAt: HARDCODED_UPDATED_AT,
    players: [...HARDCODED_PLAYERS].sort((a, b) => b.wagered - a.wagered),
  };
}

export type StakeSheetPlayer = {
  player: string;
  wagered: number;
};

export type StakeSheetResponse = {
  startDate: string;
  endDate: string;
  updatedAt: string | null;
  players: StakeSheetPlayer[];
};

type RawResponse = {
  startDate?: string;
  endDate?: string;
  updatedAt?: string | null;
  headers?: string[];
  rows?: Record<string, string>[];
};

const toNumber = (value: unknown) => {
  const amount = Number(String(value ?? "").replace(/[^0-9.-]+/g, ""));
  return Number.isFinite(amount) ? amount : 0;
};

// Stake's CSV header names aren't fixed, so match the columns by name.
const findColumn = (headers: string[], patterns: RegExp[]) => {
  for (const pattern of patterns) {
    const match = headers.find((h) => pattern.test(h));
    if (match) return match;
  }
  return undefined;
};

export async function getStakeLeaderboard(): Promise<StakeSheetResponse> {
  if (!LEADERBOARD_URL.startsWith("http")) {
    throw new Error("Stake leaderboard URL is not configured (src/lib/stakeSheet.ts).");
  }

  const res = await fetch(LEADERBOARD_URL);

  if (!res.ok) {
    throw new Error(`Failed to fetch Stake leaderboard: ${res.status}`);
  }

  const data: RawResponse = await res.json();
  const rows = Array.isArray(data.rows) ? data.rows : [];
  const headers = data.headers?.length ? data.headers : Object.keys(rows[0] || {});

  // Stake CSV: user_name | campaign_code | total_wagered_amount (USD)
  const nameKey = findColumn(headers, [/^user_name$/i, /user/i, /name/i, /player/i]);
  const wagerKey = findColumn(headers, [/^total_wagered_amount/i, /wager/i, /amount/i]);

  const players = rows
    .map((row) => ({
      player: String((nameKey && row[nameKey]) || "").trim() || "*****",
      wagered: toNumber(wagerKey && row[wagerKey]),
    }))
    .sort((a, b) => b.wagered - a.wagered);

  return {
    startDate: data.startDate || STAKE_EVENT.startDate,
    endDate: data.endDate || STAKE_EVENT.endDate,
    updatedAt: data.updatedAt ?? null,
    players,
  };
}
