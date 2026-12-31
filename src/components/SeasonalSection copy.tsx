import { useState, useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Dice5 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveSeasonalWinner, getSeasonalWinners, getCashinUser, getEvents , getSeasonalDrawWinners} from "@/lib/winners2";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { format } from "date-fns";
import { toast } from "sonner";

import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

const LeaderboardSection = () => {
  const [leaderboardData, setLeaderboardData] = useState<any[]>([]);
  const [wagerData, setwagerData] = useState<any[]>([]);
  const [winner, setWinner] = useState<null | typeof leaderboardData[0]>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [winnersHistory, setWinnersHistory] = useState<any[]>([]);
  const [passwordInput, setPasswordInput] = useState("");
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [result, setResult] = useState<null | { username: string; eligible: boolean }>(null);
  const [index, setIndex] = useState(0);
  const [shuffling, setShuffling] = useState(false);
  const [events, setEvents] = useState<any[]>([]);
  const cardRef = useRef(null);
  const isInView = useInView(cardRef, { once: false, amount: 0.3 });
  const ADMIN_PASSWORD = "djdrw2025";

  const currentMonthKey = format(new Date(), "MMMM yyyy");
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthKey);

  const mainPrizes: any[] = []; // Optional: define prizes per winner

  // Fetch leaderboard & winners
  const fetchLeaderboard = async () => setLeaderboardData(await getCashinUser());
  const fetchLeaderboardWinners = async () => setwagerData(await getSeasonalDrawWinners());
  const fetchWinners = async () => {
    const winners = await getSeasonalWinners();
    setWinnersHistory(winners);
    const currentMonthWinners = winners.filter(w => {
      const date = new Date(w.created_at);
      return format(date, "MMMM yyyy") === currentMonthKey;
    });
    setIsAuthorized(currentMonthWinners.length >= 10);
  };
  const fetchEvents = async () => setEvents(await getEvents());

  useEffect(() => {
    fetchLeaderboard();
    fetchLeaderboardWinners();
    fetchWinners();
    fetchEvents();
  }, []);

  // Search
  const handleSearch = () => {
    if (!searchValue.trim()) return setResult(null);
    const found = leaderboardData.find(
      u => u.Stake_Username.toLowerCase() === searchValue.toLowerCase()
    );
    setResult(found ? { username: found.Stake_Username, eligible: true } : { username: searchValue, eligible: false });
  };

  // Draw start
  const startDraw = () => {
    if (!isAuthorized || leaderboardData.length === 0) return;
    if (winnersHistory.length >= 10) {
      toast.error(`❌ Maximum of 10 draws reached for ${currentMonthKey}.`);
      return;
    }
    setWinner(null);
    setCountdown(10);
    setShuffling(true);
  };

  // Countdown
  useEffect(() => {
    if (!countdown || countdown <= 0) return;
    const timer = setTimeout(() => setCountdown(prev => (prev !== null ? prev - 1 : null)), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  // Select winner
  useEffect(() => {
    if (countdown !== 0 || leaderboardData.length === 0) return;
    const winnerUsernames = winnersHistory.map(w => w.name);
    const availableUsers = leaderboardData.filter(u => !winnerUsernames.includes(u.Stake_Username));

    if (!availableUsers.length) {
      toast.error("🚫 No more eligible participants!");
      setCountdown(null);
      setShuffling(false);
      return;
    }

    debugger;

    const randomIndex = Math.floor(Math.random() * availableUsers.length);
    const chosenWinner = availableUsers[randomIndex];
    const prizeAmount = mainPrizes[winnersHistory.length]?.amount ?? 0;

    const newWinner = { name: chosenWinner.Stake_Username, prize: prizeAmount, created_at: new Date().toISOString() };
    setShuffling(false);
    setTimeout(() => {
      setWinnersHistory(prev => [...prev, newWinner]);
      setWinner(newWinner);
      saveSeasonalWinner(newWinner).then(() => fetchWinners());
    }, 0);

    setCountdown(null);
  }, [countdown, leaderboardData, winnersHistory]);

  // Auto-cycle usernames
  useEffect(() => {
    if (result) return;
    const interval = setInterval(() => setIndex(prev => (leaderboardData.length ? (prev + 1) % leaderboardData.length : 0)), 3000);
    return () => clearInterval(interval);
  }, [leaderboardData, result]);

  // Clear search result
  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(null), 7000);
    return () => clearTimeout(timer);
  }, [result]);

  return (
    <section id="leaderboard" className="relative">
      <div className="container mx-auto px-4 text-center">
            {/* Header Section */}
            {events.find((ev) => ev.title?.toLowerCase() === "seasonal draw") && (() => {
              const eq = events.find((ev) => ev.title?.toLowerCase() === "seasonal draw");
              return (
                <div className="text-center mb-8">
                  <h2 className="text-4xl md:text-5xl font-bold mb-4">
                    <span className="text-white">Participants List</span>{" "}
                    <span className="text-[#5d6676]">– Seasonal Draw</span>
                  </h2>
                  <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                    All users with a minimum deposit of ₱1,000 for the {eq.draw_month} prize draw. Check if your username is listed!
                  </p>
                  <p className="mt-3 text-lg font-bold text-violet-400">
                    Total Participants: {leaderboardData.length.toLocaleString()}
                  </p>
                </div>
              );
            })()}

        {/* Search */}
        <div className="flex gap-2 w-full max-w-md mx-auto mt-6">
          <Input type="text" placeholder="Enter Stake Username" value={searchValue} onChange={e => setSearchValue(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSearch()} />
          <Button onClick={handleSearch} className="bg-violet-500 hover:bg-violet-600 text-black font-bold px-4 py-2 rounded-xl shadow-lg text-sm">Search</Button>
        </div>

        {/* Draw Card */}
        <Card ref={cardRef} className="relative h-96 w-full max-w-3xl mx-auto overflow-hidden bg-gradient-to-br from-violet-900 via-black to-violet-950 border border-violet-600 shadow-xl text-white p-6 rounded-2xl mt-6">
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div key={`search-${result.username}-${result.eligible}`} initial={{ opacity: 0, x: -300 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 300 }} transition={{ duration: 0.8 }} className={`absolute inset-0 flex items-center justify-center font-extrabold text-3xl md:text-5xl text-center uppercase ${result.eligible ? "text-green-400" : "text-red-400"}`}>
                {result.eligible ? `${result.username} is eligible` : `${result.username} is not eligible`}
              </motion.div>
            ) : shuffling && isInView ? (
              <div className="absolute inset-0 flex items-center justify-center"><img src="/xharry-logo.svg" alt="loader" className="h-48 w-48 animate-pulse" /></div>
            ) : winner ? (
              <motion.div key="winner" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: "easeOut" }} className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-6xl md:text-7xl font-extrabold text-white uppercase">{winner.name}</span>
                <span className="mt-4 text-4xl md:text-5xl font-bold text-emerald-400">₱{Number(winner.prize).toLocaleString()}</span>
              </motion.div>
            ) : (
              <motion.div key={leaderboardData[index]?.Stake_Username + "_cycle"} initial={{ opacity: 0, x: -300 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 300 }} transition={{ duration: 0.8, ease: "easeInOut" }} className="absolute inset-0 flex items-center justify-center text-6xl font-extrabold text-violet-300 uppercase text-center">
                {leaderboardData[index]?.Stake_Username}
              </motion.div>
            )}
          </AnimatePresence>
        </Card>

        {/* Draw Controls */}
        <div className="text-center mt-6">
          {!isAuthorized ? (
            <Dialog>
              <DialogTrigger asChild>
                <Button className="bg-violet-500 hover:bg-violet-600 text-black font-bold px-4 py-2 rounded-xl shadow-lg text-sm">Draw Unlock</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle className="text-center">Admin Access</DialogTitle>
                  <DialogDescription className="text-center">Enter the admin password to unlock the draw.</DialogDescription>
                </DialogHeader>
                <div className="flex flex-col space-y-4 mt-4">
                  <input type="password" placeholder="Enter admin password" value={passwordInput} onChange={e => setPasswordInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter") passwordInput === ADMIN_PASSWORD ? setIsAuthorized(true) : toast.error("Wrong password!") }} className="border px-4 py-2 rounded-md w-full text-black"/>
                  <Button onClick={() => passwordInput === ADMIN_PASSWORD ? setIsAuthorized(true) : toast.error("Wrong password!")} className="bg-violet-500 hover:bg-violet-600 text-black font-bold px-4 py-2 rounded-xl shadow-lg text-sm">Unlock</Button>
                </div>
              </DialogContent>
            </Dialog>
          ) : (
            <>
              {!countdown && !winner && leaderboardData.length > 0 && (
                <Button onClick={startDraw} disabled={winnersHistory.length >= 10} className="bg-violet-500 hover:bg-violet-600 text-black font-bold px-4 py-2 rounded-xl shadow-lg text-sm">
                  {winnersHistory.length >= 10 ? "Event Completed - Wait for Next Month" : `🎲 Draw Winner #${winnersHistory.length + 1}`}
                </Button>
              )}
              {countdown !== null && countdown > 0 && (
                <div className="mt-6 flex flex-col items-center">
                  <Dice5 className="w-16 h-16 text-primary mb-3 animate-spin"/>
                  <p className="text-lg font-bold text-muted-foreground">Drawing in <span className="text-primary">{countdown}s</span>...</p>
                </div>
              )}
              {winner && <Button onClick={() => setWinner(null)} className="bg-violet-500 hover:bg-violet-600 text-black font-bold px-4 py-2 rounded-xl shadow-lg text-sm mt-4">Draw Again</Button>}
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default LeaderboardSection;
