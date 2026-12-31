import { useState, useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
import { saveWinner, getWinners, getLeaderboard, getEvents, getLeaderboardWinners, getSeasonalDrawWinners } from "@/lib/winners2";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { format } from "date-fns";

const getMedal = (index: number) => {
  switch (index) {
    case 0:
      return "🥇";
    case 1:
      return "🥈";
    case 2:
      return "🥉";
    default:
      return "🎖️";
  }
};

const LeaderboardSection = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [leaderboardData, setLeaderboardData] = useState<any[]>([]);
  const [wagerData, setwagerData] = useState<any[]>([]);
  const [seasonalWinners, setSeasonalWinners] = useState<any[]>([]);
  const [winner, setWinner] = useState<null | typeof leaderboardData[0]>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [winnersHistory, setWinnersHistory] = useState<any[]>([]);
  const [passwordInput, setPasswordInput] = useState("");
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [result, setResult] = useState<null | { username: string; eligible: boolean }>(null);
  const [index, setIndex] = useState(0);
  const [shuffling, setShuffling] = useState(false);
  const [timeLeft, setTimeLeft] = useState<{ [key: number]: any }>({});
  const currentMonthKey = format(new Date(), "MMMM yyyy");
  const [activeTab, setActiveTab] = useState<"leaderboard" | "history" | "seasonal">("leaderboard");

  const [selectedLeaderboardMonth, setSelectedLeaderboardMonth] = useState<string>(currentMonthKey);
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthKey);
  const [selectedSeasonalMonth, setSelectedSeasonalMonth] = useState<string>(currentMonthKey);

  const cardRef = useRef(null);
  const isInView = useInView(cardRef, { once: false, amount: 0.3 });

  const ADMIN_PASSWORD = "djdrw2025";

  const fetchEvents = async () => {
    const data = await getEvents();
    if (data) setEvents(data);
  };

  const fetchLeaderboardWinners = async () => {
    const data = await getLeaderboardWinners();
    setwagerData(data || []);
  };

  const fetchSeasonalDrawWinners = async () => {
    const data = await getSeasonalDrawWinners();
    setSeasonalWinners(data || []);
  };

  const fetchLeaderboard = async () => {
    const users = await getLeaderboard();
    setLeaderboardData(users);
  };

  const fetchWinners = async () => {
    const winners = await getWinners();
    setWinnersHistory(winners);
  };

  useEffect(() => {
    fetchEvents();
    fetchLeaderboardWinners();
    fetchLeaderboard();
    fetchWinners();
    fetchSeasonalDrawWinners();
  }, []);

  useEffect(() => {
  let isMounted = true;

  const fetchAllData = async () => {
    if (!isMounted) return;

    const [
      eventsData,
      leaderboardWinnersData,
      leaderboardUsers,
      monthlyWinners,
      seasonalDrawWinners,
    ] = await Promise.all([
      getEvents(),
      getLeaderboardWinners(),
      getLeaderboard(),
      getWinners(),
      getSeasonalDrawWinners(),
    ]);

    if (!isMounted) return;

    if (eventsData) setEvents(eventsData);
    if (leaderboardWinnersData) setwagerData(leaderboardWinnersData);
    if (leaderboardUsers) setLeaderboardData(leaderboardUsers);
    if (monthlyWinners) setWinnersHistory(monthlyWinners);
    if (seasonalDrawWinners) setSeasonalWinners(seasonalDrawWinners);
  };

  // Initial fetch
  fetchAllData();

  // Poll every 15 seconds
  const interval = setInterval(fetchAllData, 15000);

  return () => {
    isMounted = false;
    clearInterval(interval);
  };
}, []);


  // Group wager data by month
  const wagerDataByMonth = wagerData.reduce((acc, item) => {
    if (!item.created_at) return acc;
    const date = new Date(item.created_at);
    const monthKey = format(date, "MMMM yyyy");
    if (!acc[monthKey]) acc[monthKey] = [];
    acc[monthKey].push(item);
    return acc;
  }, {} as Record<string, typeof wagerData>);

  if (!wagerDataByMonth[currentMonthKey]) wagerDataByMonth[currentMonthKey] = [];

  // Group monthly draw winners by month
  const winnersByMonth = winnersHistory.reduce((acc, winner) => {
    if (!winner.created_at) return acc;
    const date = new Date(winner.created_at);
    const monthKey = format(date, "MMMM yyyy");
    if (!acc[monthKey]) acc[monthKey] = [];
    acc[monthKey].push(winner);
    return acc;
  }, {} as Record<string, typeof winnersHistory>);

  if (!winnersByMonth[currentMonthKey]) winnersByMonth[currentMonthKey] = [];

  // Group seasonal draw winners by month
  const seasonalByMonth = seasonalWinners.reduce((acc, winner) => {
    if (!winner.created_at) return acc;
    const date = new Date(winner.created_at);
    const monthKey = format(date, "MMMM yyyy");
    if (!acc[monthKey]) acc[monthKey] = [];
    acc[monthKey].push(winner);
    return acc;
  }, {} as Record<string, typeof seasonalWinners>);

  if (!seasonalByMonth[currentMonthKey]) seasonalByMonth[currentMonthKey] = [];

  const getOrdinalSuffix = (n: number) => {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };

  return (
    <Card
      className=" w-full max-w-3xl mx-auto bg-gradient-to-br from-violet-900 via-black to-violet-950 
      border border-violet-600 shadow-xl text-white p-6 rounded-2xl"
    >
      {/* Tabs */}
      <div className="flex justify-center mb-6 gap-4 flex-wrap">
        <button
          className={`px-4 py-2 rounded-xl font-bold ${
            activeTab === "leaderboard"
              ? "bg-violet-500 text-black"
              : "bg-violet-800/30 text-white"
          }`}
          onClick={() => setActiveTab("leaderboard")}
        >
          🏆 Leaderboard Winner History
        </button>
        <button
          className={`px-4 py-2 rounded-xl font-bold ${
            activeTab === "history"
              ? "bg-violet-500 text-black"
              : "bg-violet-800/30 text-white"
          }`}
          onClick={() => setActiveTab("history")}
        >
          📜 Monthly Draw Winner History
        </button>
        <button
          className={`px-4 py-2 rounded-xl font-bold ${
            activeTab === "seasonal"
              ? "bg-violet-500 text-black"
              : "bg-violet-800/30 text-white"
          }`}
          onClick={() => setActiveTab("seasonal")}
        >
          🎄 Seasonal Draw Winner History
        </button>
      </div>

      {/* 🏆 Leaderboard Tab */}
      {activeTab === "leaderboard" && (
        <div>
          <div className="mb-6 flex justify-center">
            <select
              value={selectedLeaderboardMonth}
              onChange={(e) => setSelectedLeaderboardMonth(e.target.value)}
              className="bg-violet-800/30 border border-violet-600 text-white rounded-lg px-4 py-2"
            >
              {Object.keys(wagerDataByMonth).map((month) => (
                <option key={month} value={month}>
                  {month}
                </option>
              ))}
            </select>
          </div>

          {selectedLeaderboardMonth && wagerDataByMonth[selectedLeaderboardMonth]?.length > 0 ? (
            <div className="border border-violet-600 rounded-lg overflow-hidden">
              <div className="grid grid-cols-3 bg-violet-800/50 text-white font-bold px-4 py-2 border-b border-violet-600">
                <span>Player</span>
                <span className="text-center">Wagered</span>
                <span className="text-right">Prize</span>
              </div>
              {wagerDataByMonth[selectedLeaderboardMonth]
                .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
                .map((w, i) => (
                  <div key={i} className="grid grid-cols-3 px-4 py-2 border-b border-violet-700 text-white items-center">
                    <span className="flex items-center gap-2 font-semibold">
                      {getMedal(i)} {getOrdinalSuffix(i + 1)} — {w.player}
                    </span>
                    <span className="text-center">
                      ${Number(w.wagered || 0).toLocaleString()}
                    </span>
                    <span className="text-emerald-400 font-bold text-right">
                      ₱{Number(w.prize || 0).toLocaleString()}
                    </span>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-violet-300 text-center">No winners yet.</p>
          )}
        </div>
      )}

      {/* 📜 Monthly Draw Tab */}
      {activeTab === "history" && (
        <div>
          <div className="mb-6 flex justify-center">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-violet-800/30 border border-violet-600 text-white rounded-lg px-4 py-2"
            >
              {Object.keys(winnersByMonth).map((month) => (
                <option key={month} value={month}>
                  {month}
                </option>
              ))}
            </select>
          </div>

          {selectedMonth && winnersByMonth[selectedMonth]?.length > 0 ? (
            <div className="border border-violet-600 rounded-lg overflow-hidden">
              <div className="grid grid-cols-2 bg-violet-800/50 text-white font-bold px-4 py-2 border-b border-violet-600">
                <span>Player</span>
                <span className="text-right">Prize</span>
              </div>
              {winnersByMonth[selectedMonth].map((w, i) => (
                <div key={i} className="grid grid-cols-2 px-4 py-2 border-b border-violet-700 text-white items-center">
                  <span className="flex items-center gap-2 font-semibold">
                    {getMedal(i)} {getOrdinalSuffix(i + 1)} — {w.name}
                  </span>
                  <span className="text-emerald-400 font-bold text-right">
                    ₱{Number(w.prize).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-violet-300 text-center">No winners yet.</p>
          )}
        </div>
      )}

{/* 🎄 Seasonal Draw Tab */}
{activeTab === "seasonal" && (
  <div>
    <div className="mb-6 flex justify-center">
      <select
        value={selectedSeasonalMonth}
        onChange={(e) => setSelectedSeasonalMonth(e.target.value)}
        className="bg-violet-800/30 border border-violet-600 text-white rounded-lg px-4 py-2"
      >
        {Object.keys(seasonalByMonth).map((month) => (
          <option key={month} value={month}>
            {month}
          </option>
        ))}
      </select>
    </div>

    {selectedSeasonalMonth && seasonalByMonth[selectedSeasonalMonth]?.length > 0 ? (
      <div className="border border-violet-600 rounded-lg overflow-hidden">
        <div className="grid grid-cols-2 bg-violet-800/50 text-white font-bold px-4 py-2 border-b border-violet-600">
          <span>Player</span>
          <span className="text-right">Prize</span>
        </div>
        {seasonalByMonth[selectedSeasonalMonth]
          .sort((a, b) => (b.prize || 0) - (a.prize || 0)) // <-- sort by prize descending
          .map((w, i) => (
            <div
              key={i}
              className="grid grid-cols-2 px-4 py-2 border-b border-violet-700 text-white items-center"
            >
              <span className="flex items-center gap-2 font-semibold">
                {getMedal(i)} {getOrdinalSuffix(i + 1)} — {w.name}
              </span>
              <span className="text-emerald-400 font-bold text-right">
                ₱{Number(w.prize).toLocaleString()}
              </span>
            </div>
          ))}
      </div>
    ) : (
      <p className="text-violet-300 text-center">No seasonal winners yet.</p>
    )}
  </div>
)}

    </Card>
  );
};

export default LeaderboardSection;
