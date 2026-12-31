import { supabase } from "./supabaseClient";

const SHEET_BASE_CSV =
  "https://app.trevor.io/share/view/3416179f-7dc1-4b02-9fd7-b0ce5b0a156e/1d/djardeljicko_Stake_com_Stake_Exclusives_Sheets_27_Jul_27_Aug.csv?seed=34";

async function fetchSheetTab(tab: string) {
  const urls: string[] = [];

  if (SHEET_BASE_CSV.includes("trevor.io")) {
    urls.push(SHEET_BASE_CSV);
  } else if (tab === "current") {
    urls.push(SHEET_BASE_CSV);
  } else if (tab === "previous") {
    urls.push(SHEET_BASE_CSV);
  } else if (/^\d+$/.test(tab)) {
    urls.push(`${SHEET_BASE_CSV}&gid=${tab}`);
  } else {
    urls.push(`${SHEET_BASE_CSV}&sheet=${encodeURIComponent(tab)}`);
  }

  let lastError: unknown;

  for (const url of urls) {
    try {
      const res = await fetch(url);

      if (!res.ok) {
        lastError = new Error(`Failed to fetch sheet ${tab}: ${res.statusText}`);
        continue;
      }

      const text = await res.text();

      const lines = text
        .split(/\r?\n/)
        .filter((l) => l.trim() !== "");

      if (lines.length <= 1) return [];

      const splitRow = (row: string) =>
        row
          .split(/,(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)/)
          .map((c) => c.replace(/^\"|\"$/g, "").trim());

      const headers = splitRow(lines[0]).map((h) => h.trim());

      return lines.slice(1).map((line) => {
        const cols = splitRow(line);

        const obj: any = {};

        headers.forEach((h, i) => {
          obj[h] = cols[i] ?? "";
        });

        return obj;
      });
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError ?? new Error(`Failed to fetch sheet ${tab}`);
}

export async function saveWinner(winner: { name: string , prize: number}) {
  const { data, error } = await supabase
    .from("raffle_winner")
    .insert([
      {
        name: winner.name,
        prize: winner.prize
      },
    ]);

  if (error) {
    console.error("❌ Error saving winner:", error);
  } else {
  }
}

export async function saveSeasonalWinner(winner: { name: string , prize: number}) {
  debugger;
  const { data, error } = await supabase
    .from("season_draw_winner")
    .insert([
      {
        name: winner.name,
        prize: winner.prize
      },
    ]);

  if (error) {
    console.error("❌ Error saving winner:", error);
  } else {
  }
}

// ✅ Fetch leaderboard data from Supabase
export async function getLeaderboard() {
  const { data, error } = await supabase
    .from("cashin_user")
    .select("*")
    
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Error fetching leaderboard:", error);
    return [];
  }

  return data;
}

// ✅ Fetch leaderboard data from Supabase
export async function getCashinUser() {
  const { data, error } = await supabase
    .from("cashin_user_seasonal_event")
    .select("*")
    .or("Note.is.null,and(Note.neq.Ivy Raffle,Note.neq.DJ Raffle)") // ✅ NULL or not Ivy/DJ
    .gte("PHP_Amount", 1000) // ✅ Only include users with PHP_Amount >= 1000
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Error fetching leaderboard:", error);
    return [];
  }

  return data;
}

// ✅ Fetch leaderboard data from Supabase
export async function getPrediction() {
  const { data, error } = await supabase
    .from("prediction")
    .select("*")
    .eq("bet_status", "active"); // ✅ only get active predictions



  if (error) {
    console.error("Error fetching predictions:", error);
    return [];
  }

  return data;
}

export async function getEvents() {
  const { data, error } = await supabase
    .from("events")
    .select("*")


  if (error) {
    console.error("Error fetching events:", error);
    return [];
  }

  return data;
}

export async function hasActivePrediction() {
  const { data, error } = await supabase
    .from("prediction")
    .select("id") // just need any column
    .eq("bet_status", "active")
    .limit(1); // no need to fetch all, just check if any exist

  if (error) {
    console.error("Error checking active predictions:", error);
    return false;
  }

  return data.length > 0; // true if at least one active prediction exists
}

// ✅ Fetch leaderboard data from Supabase
export async function getWager() {
  try {
    const rows: any[] = await fetchSheetTab("current").catch((e) => {
      console.error("Error fetching current sheet:", e);
      return [];
    });

    debugger;
    const mapped = rows
      .map((r) => {
        const wagerRaw = (r["bet_value"] ?? r["bet value"] ?? r["wagered"] ?? r["Wagered"] ?? "0").toString();
        const wagered = parseFloat(wagerRaw.replace(/[^0-9.-]+/g, "")) || 0;

        // support multiple header variants for username
        const username =
          r["user_name"] ?? r["user name"] ?? r["username"] ?? r["user"] ?? r["player"] ?? "";

        return {
          player: username,
          name: username,
          wagered,
          rank: r["rank"] ? parseInt(r["rank"], 10) : null,
          affiliate_name: r["affiliate_name"] ?? r["affiliate name"] ?? "",
          campaign_code: r["campaign_code"] ?? r["campaign code"] ?? "",
          start_date_utc: r["start_date_utc"] ?? r["start_date"] ?? "",
          end_date_utc: r["end_date_utc"] ?? r["end_date"] ?? "",
          prize: r["prize"] ? Number(r["prize"]) : 0,
        };
      })
      .filter((x) => x.wagered > 0)
      .sort((a, b) => b.wagered - a.wagered)
      .slice(0, 15);

    return mapped;
  } catch (error) {
    console.error("Error fetching wagers from sheet:", error);
    return [];
  }
}

// ✅ Fetch events with title "Prestige Event"
export async function getPrestigeEvents() {
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("title", "Prestige Event"); // Filter by title

  if (error) {
    console.error("Error fetching Prestige Events:", error);
    return [];
  }

  return data; // This is already a JSON array
}

// ✅ Fetch events with title "Prestige Event"
export async function getLeaderboardWinners() {
  try {
    const rowsCurrent = await fetchSheetTab("current").catch((e) => {
      console.error("Error fetching current tab for leaderboard winners:", e);
      return [];
    });

    const rowsPrevious = await fetchSheetTab("previous").catch((e) => {
      console.error("Error fetching previous tab for leaderboard winners:", e);
      return [];
    });

    const mapRow = (r: any) => {
      const wagerRaw = (r["bet_value"] ?? r["bet value"] ?? r["wagered"] ?? r["Wagered"] ?? "0").toString();
      const wagered = parseFloat(wagerRaw.replace(/[^0-9.-]+/g, "")) || 0;

      return {
        affiliate_name: r["affiliate_name"] ?? r["affiliate name"] ?? "",
        campaign_code: r["campaign_code"] ?? r["campaign code"] ?? "",
        user_name: r["user_name"] ?? r["user name"] ?? r["user_name"] ?? "",
        wagered,
        rank: r["rank"] ? parseInt(r["rank"], 10) : null,
        start_date_utc: r["start_date_utc"] ?? r["start_date"] ?? "",
        end_date_utc: r["end_date_utc"] ?? r["end_date"] ?? "",
        created_at: r["start_date_utc"] ?? r["start_date"] ?? r["end_date_utc"] ?? r["end_date"] ?? "",
        prize: r["prize"] ? Number(r["prize"]) : 0,
      };
    };

    const combined = [...rowsCurrent.map(mapRow), ...rowsPrevious.map(mapRow)];

    return combined;
  } catch (error) {
    console.error("Error fetching leaderboard winners from sheets:", error);
    return [];
  }
}

export async function getLeaderboardCurrent() {
  try {
    const rows: any[] = await fetchSheetTab("current").catch((e) => {
      console.error("Error fetching current tab:", e);
      return [];
    });

    return rows.map((r: any) => {
      const wagerRaw = (r["bet_value"] ?? r["bet value"] ?? r["wagered"] ?? r["Wagered"] ?? "0").toString();
      const wagered = parseFloat(wagerRaw.replace(/[^0-9.-]+/g, "")) || 0;

      const username =
        r["user_name"] ?? r["user name"] ?? r["username"] ?? r["user"] ?? r["player"] ?? "";

      return {
        affiliate_name: r["affiliate_name"] ?? r["affiliate name"] ?? "",
        campaign_code: r["campaign_code"] ?? r["campaign code"] ?? "",
        user_name: username,
        wagered,
        rank: r["rank"] ? parseInt(r["rank"], 10) : null,
        start_date_utc: r["start_date_utc"] ?? r["start_date"] ?? "",
        end_date_utc: r["end_date_utc"] ?? r["end_date"] ?? "",
        created_at: r["start_date_utc"] ?? r["start_date"] ?? r["end_date_utc"] ?? r["end_date"] ?? "",
        prize: r["prize"] ? Number(r["prize"]) : 0,
        player: username,
        name: username,
      };
    });
  } catch (error) {
    console.error("Error fetching current leaderboard from sheet:", error);
    return [];
  }
}

export async function getLeaderboardPrevious() {
  try {
    const rowsPrevious = await fetchSheetTab("previous").catch((e) => {
      console.error("Error fetching previous tab for leaderboard winners:", e);
      return [];
    });


    return rowsPrevious.map((r: any) => {
      const wagerRaw = (r["bet_value"] ?? r["bet value"] ?? r["wagered"] ?? r["Wagered"] ?? "0").toString();
      const wagered = parseFloat(wagerRaw.replace(/[^0-9.-]+/g, "")) || 0;

      return {
        affiliate_name: r["affiliate_name"] ?? r["affiliate name"] ?? "",
        campaign_code: r["campaign_code"] ?? r["campaign code"] ?? "",
        user_name: r["user_name"] ?? r["user name"] ?? r["user_name"] ?? "",
        wagered,
        rank: r["rank"] ? parseInt(r["rank"], 10) : null,
        start_date_utc: r["start_date_utc"] ?? r["start_date"] ?? "",
        end_date_utc: r["end_date_utc"] ?? r["end_date"] ?? "",
        created_at: r["start_date_utc"] ?? r["start_date"] ?? r["end_date_utc"] ?? r["end_date"] ?? "",
        prize: r["prize"] ? Number(r["prize"]) : 0,
      };
    });
  } catch (error) {
    console.error("Error fetching previous leaderboard from sheet:", error);
    return [];
  }
}

// ✅ Fetch events with title "Prestige Event"
export async function getSeasonalDrawWinners() {
  const { data, error } = await supabase
    .from("season_draw_winner")
    .select("*");
    
  if (error) {
    console.error("Error fetching Prestige Events:", error);
    return [];
  }

  return data; // This is already a JSON array
}



// ✅ Fetch all videos from leaderboard_winner table
export async function getLeaderboardVideos() {
  const { data, error } = await supabase
    .from("entertainment_video")
    .select("id, title, video_url") // Select only needed columns
    .order("id", { ascending: true });

  if (error) {
    console.error("Error fetching videos:", error);
    return [];
  }

  // Normalize field names for your component
  return data.map((v) => ({
    id: v.id,
    title: v.title,
    videoUrl: v.video_url,
  }));
}

export async function getWinners() {
  const { data, error } = await supabase
    .from("raffle_winner")
    .select("*")
   .not("name", "eq", "") // ✅ exclude blank names
   .not("prize", "eq", 0) 
   .order("prize", { ascending: false }); // ⬅️ highest prize first

  if (error) {
    console.error("❌ Error fetching winners:", error);
    return [];
  }

  return data;
}

export async function getSeasonalWinners() {
  const { data, error } = await supabase
    .from("season_draw_winner")
    .select("*")
   .not("name", "eq", "") // ✅ exclude blank names
   .not("prize", "eq", 0) 
   .order("prize", { ascending: false }); // ⬅️ highest prize first

  if (error) {
    console.error("❌ Error fetching winners:", error);
    return [];
  }

  return data;
}


