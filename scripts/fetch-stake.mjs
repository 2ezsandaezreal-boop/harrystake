// Fetches the Stake affiliate leaderboard once and saves it to
// src/data/stakeLeaderboard.json, which the site uses as hard-coded data.
// Run: npm run stake:fetch   (reads STAKE_AFFILIATE_TOKEN from .env.local)

import { writeFileSync, mkdirSync } from "node:fs";

const token = process.env.STAKE_AFFILIATE_TOKEN;
if (!token) {
  console.error("STAKE_AFFILIATE_TOKEN not set. Add it to .env.local.");
  process.exit(1);
}

// Keep the snapshot fetch aligned with the 28th-to-27th leaderboard period.
const nowInPhilippines = new Date(Date.now() + 8 * 60 * 60 * 1000);
let year = nowInPhilippines.getUTCFullYear();
let month = nowInPhilippines.getUTCMonth();
if (nowInPhilippines.getUTCDate() < 28) month -= 1;

const startDate = Date.UTC(year, month, 28) - 8 * 60 * 60 * 1000;
const endDate =
  Date.UTC(year, month + 1, 28) - 8 * 60 * 60 * 1000 - 1000;

const params = new URLSearchParams({
  timePeriod: "customRange",
  startDate: String(startDate),
  endDate: String(endDate),
  isStakeExclusive: "true",
  limit: "100",
  offset: "0",
});

const res = await fetch(`https://api.stake.com/affiliate/leaderboard?${params}`, {
  headers: { "x-access-token": token, Accept: "text/csv" },
});
const body = await res.text();

if (!res.ok) {
  console.error(`Stake API returned HTTP ${res.status}\n${body}`);
  process.exit(1);
}

// Minimal CSV parser (handles quoted fields)
const parseCsv = (text) =>
  text
    .trim()
    .split(/\r?\n/)
    .map((line) => {
      const cells = [];
      let cell = "";
      let quoted = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (quoted) {
          if (ch === '"' && line[i + 1] === '"') { cell += '"'; i++; }
          else if (ch === '"') quoted = false;
          else cell += ch;
        } else if (ch === '"') quoted = true;
        else if (ch === ",") { cells.push(cell); cell = ""; }
        else cell += ch;
      }
      cells.push(cell);
      return cells;
    });

const [headers = [], ...rows] = parseCsv(body);

// Stake CSV: user_name | campaign_code | total_wagered_amount (USD)
const findColumn = (patterns) => {
  for (const pattern of patterns) {
    const index = headers.findIndex((h) => pattern.test(h));
    if (index !== -1) return index;
  }
  return -1;
};
const nameIndex = findColumn([/^user_name$/i, /user/i, /name/i, /player/i]);
const wagerIndex = findColumn([/^total_wagered_amount/i, /wager/i, /amount/i]);

if (nameIndex === -1 || wagerIndex === -1) {
  console.error("Could not find name/wager columns. Headers:", headers);
  process.exit(1);
}

const players = rows
  .map((row) => ({
    player: String(row[nameIndex] || "").trim(),
    wagered: Number(String(row[wagerIndex] || "").replace(/[^0-9.-]+/g, "")) || 0,
  }))
  .filter((p) => p.player)
  .sort((a, b) => b.wagered - a.wagered);

if (players.length === 0) {
  console.error("Stake returned no leaderboard rows; existing snapshot was left unchanged.");
  process.exit(1);
}

mkdirSync("src/data", { recursive: true });
writeFileSync(
  "src/data/stakeLeaderboard.json",
  JSON.stringify({ updatedAt: new Date().toISOString(), players }, null, 2) + "\n"
);

console.log(`Saved ${players.length} players to src/data/stakeLeaderboard.json`);
players.slice(0, 10).forEach((p, i) => console.log(`#${i + 1} ${p.player} $${p.wagered}`));
