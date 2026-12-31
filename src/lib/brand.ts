// Single source of truth for the XHARRY brand.
// Update handles / links here if any of them differ from the defaults.

export const BRAND = {
  name: "XHARRY",
  code: "XHARRY",
  tagline: "Casino streams, bonuses, rewards and events.",
  kickChannel: "harryidgaf",
} as const;

export const LINKS = {
  kick: `https://kick.com/${BRAND.kickChannel}`,
  kickApi: `https://kick.com/api/v2/channels/${BRAND.kickChannel}`,
  facebook: "https://www.facebook.com/harryidgaf",
  messenger: "https://m.me/harryidgaf",
  x: "https://x.com/stakexharry",
  stakeAc: `https://stake.ac/registration?&offer=${BRAND.code}`,
  stakeGames: `https://stake.games/registration?&offer=${BRAND.code}`,
  stakeCom: `https://stake.com/registration?&offer=${BRAND.code}`,
} as const;
