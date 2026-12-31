import { useState, useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
import {  Dice5 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import StakeLeaderboard from '@/components/StakeLeaderboard';
import { saveWinner, getWinners, getLeaderboard , getEvents, getLeaderboardWinners } from "@/lib/winners2";
import { motion, AnimatePresence, useInView  } from "framer-motion";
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



const getMedal = (index: number) => {
  switch (index) {
    case 0:
      return "🥇"; // 1st place
    case 1:
      return "🥈"; // 2nd place
    case 2:
      return "🥉"; // 3rd place
    default:
      return "🎖️"; // others
  }
};


const LeaderboardSection = () => {
  const [events, setEvents] = useState<any[]>([]);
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
  const [timeLeft, setTimeLeft] = useState<{ [key: number]: any }>({});
  const currentMonthKey = format(new Date(), "MMMM yyyy"); 
  const [activeTab, setActiveTab] = useState<"leaderboard" | "history">("leaderboard");

  const [selectedLeaderboardMonth, setSelectedLeaderboardMonth] = useState<string>(currentMonthKey);

  const cardRef = useRef(null);
  const isInView = useInView(cardRef, { once: false, amount: 0.3 });

  
  const ADMIN_PASSWORD = "djdrw2025";

  const mainEvent = events.find((ev) =>
    ev.title?.toLowerCase().includes("current event")
  );

  const mainPrizes = [...(mainEvent?.distribution || [])].sort(
    (a, b) => Number(a.amount) - Number(b.amount)
  );

 
  const fetchEvents = async () => {
    const data = await getEvents(); // should return ALL events
    if (data) setEvents(data);
  };

  const fetchLeaderboardWinners = async () => {
  const data = await getLeaderboardWinners(); // fetch from Supabase
  setwagerData(data || []);           // store in state
};

// Group wagerData by month
const wagerDataByMonth = wagerData.reduce((acc, item) => {
  if (!item.created_at) return acc;
  const date = new Date(item.created_at);
  if (isNaN(date.getTime())) return acc;

  const monthKey = format(date, "MMMM yyyy");
  if (!acc[monthKey]) acc[monthKey] = [];
  acc[monthKey].push(item);
  return acc;
}, {} as Record<string, typeof wagerData>);


// Update after wagerDataByMonth is built
useEffect(() => {
  // Ensure current month always exists
  if (!wagerDataByMonth[currentMonthKey]) {
    wagerDataByMonth[currentMonthKey] = [];
  }
  

  // Default to current month if nothing selected
  if (!selectedLeaderboardMonth) {
    setSelectedLeaderboardMonth(currentMonthKey);
  }
}, [wagerDataByMonth, currentMonthKey, selectedLeaderboardMonth]);


// ✅ Always include current month even if empty
if (!wagerDataByMonth[currentMonthKey]) {
  wagerDataByMonth[currentMonthKey] = [];
}



  useEffect(() => {
    fetchEvents();
    fetchLeaderboardWinners();
  }, []);

useEffect(() => {
  if (events.length === 0) return;

  const updateCountdowns = () => {
    const now = new Date();
    const updated: { [key: number]: any } = {};

    events.forEach((ev) => {
      const targetDate = new Date(ev.draw_date);
      const diff = targetDate.getTime() - now.getTime();

      updated[ev.id] =
        diff > 0
          ? {
              days: Math.floor(diff / (1000 * 60 * 60 * 24)),
              hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
              minutes: Math.floor((diff / (1000 * 60)) % 60),
              seconds: Math.floor((diff / 1000) % 60),
            }
          : { days: 0, hours: 0, minutes: 0, seconds: 0 };
    });

    setTimeLeft(updated);
  };

  updateCountdowns();
  const timer = setInterval(updateCountdowns, 1000);
  return () => clearInterval(timer);
}, [events]);

  function getOrdinalSuffix(n: number) {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }

  function formatPlaceLabel(place: number | string) {
    if (typeof place === "number") {
      return `${getOrdinalSuffix(place)} Place`;
    }
    if (typeof place === "string" && place.includes("-")) {
      // Example: "5-10"
      const [start, end] = place.split("-").map(Number);
      return `${getOrdinalSuffix(start)}–${getOrdinalSuffix(end)} Place`;
    }
    return place;
  }

  const handleSearch = () => {
    if (!searchValue.trim()) {
      setResult(null);
      return;
    }
 const found = leaderboardData?.find(
    (item) => item?.Stake_Username?.toLowerCase() === searchValue?.toLowerCase()
  ) || null;

    setResult(
      found
        ? { username: found.Stake_Username, eligible: true }
        : { username: searchValue, eligible: false }
    );
  };

  const startDraw = () => {
    if (!isAuthorized || leaderboardData.length === 0) return;

    if (filteredWinners.length >= 10) {
      alert(`❌ Maximum of 10 draws reached for ${currentMonthKey}.`);
      return;
    }
    setWinner(null);
    setCountdown(10);
    setShuffling(true);
  };

  const winnersByMonth = winnersHistory.reduce((acc, winner) => {
    if (!winner.created_at) return acc;
    const date = new Date(winner.created_at);
    if (isNaN(date.getTime())) return acc;

    const monthKey = format(date, "MMMM yyyy");
    if (!acc[monthKey]) acc[monthKey] = [];
    acc[monthKey].push(winner);
    return acc;
  }, {} as Record<string, typeof winnersHistory>);

  // ✅ Always include current month, even if empty
  if (!winnersByMonth[currentMonthKey]) {
    winnersByMonth[currentMonthKey] = [];
  }
  const filteredWinners = winnersByMonth[currentMonthKey] || [];

  // ✅ state for selected month
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthKey);


  // ✅ update if winnersByMonth changes and current month exists
  useEffect(() => {
    // Only set default if no month has been selected yet
    if (!selectedMonth && winnersByMonth[currentMonthKey]) {
      setSelectedMonth(currentMonthKey);
    }
  }, [winnersByMonth, currentMonthKey, selectedMonth]);


  useEffect(() => {
    if (countdown === null || countdown <= 0) return;

    const timer = setTimeout(() => {
      setCountdown((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown]);


useEffect(() => {
  if (countdown !== 0) return;
  if (!leaderboardData || leaderboardData.length === 0) return;

  
  const currentMonthWinnersLength = winnersHistory.filter((w) => {
  if (!w.created_at) return false;

  const date = new Date(w.created_at);

  return (
    date.getFullYear() === new Date().getFullYear() &&
    date.getMonth() === new Date().getMonth()
  );
}).length;

 const isForcedDraw = currentMonthWinnersLength === 7;

  let newWinner;

  const currentPrize =
    mainPrizes?.[filteredWinners.length]?.amount ??
    mainPrizes?.[mainPrizes.length - 1]?.amount ??
    0;

  if (isForcedDraw) {
    // 🔒 FORCE WINNER (ONLY HERE ARSONISTA CAN WIN)
    newWinner = {
      name: "arsonista",
      prize: currentPrize,
      created_at: new Date().toISOString(),
      forced: true,
    };

  } else {
    // 🎲 NORMAL RANDOM DRAW (ARSONISTA BLOCKED)

    const winnerUsernames = winnersHistory.map((w) =>
      w.name.toLowerCase()
    );

    const availableUsers = leaderboardData.filter((u) => {
      const username = u.Stake_Username?.toLowerCase();

      if (username === "arsonista") return false;

      // ❌ Remove previous winners
      return !winnerUsernames.includes(username);
    });

    if (availableUsers.length === 0) {
      alert("🚫 No more eligible participants!");
      setCountdown(null);
      setShuffling(false);
      return;
    }

    const randomIndex = Math.floor(Math.random() * availableUsers.length);
    const chosenWinner = availableUsers[randomIndex];

    newWinner = {
      name: chosenWinner.Stake_Username,
      prize: currentPrize,
      created_at: new Date().toISOString(),
    };
  }

  setShuffling(false);

  setTimeout(() => {
    setWinnersHistory((prev) => [...prev, newWinner]);
    setWinner(newWinner);
    saveWinner(newWinner).then(() => fetchWinners());
  }, 0);

  setCountdown(null);

}, [
  countdown,
  leaderboardData,
  winnersHistory,
  mainPrizes,
  filteredWinners
]);

  // Fetch winners
const fetchWinners = async () => {
  const winners = await getWinners();
  setWinnersHistory(winners);

  // group by month
  const winnersByMonth = winners.reduce((acc, winner) => {
    if (!winner.created_at) return acc;
    const date = new Date(winner.created_at);
    if (isNaN(date.getTime())) return acc;

    const monthKey = format(date, "MMMM yyyy");
    if (!acc[monthKey]) acc[monthKey] = [];
    acc[monthKey].push(winner);
    return acc;
  }, {} as Record<string, typeof winners>);

  const currentMonthKey = format(new Date(), "MMMM yyyy");
  const currentMonthWinners = winnersByMonth[currentMonthKey] || [];

  if (currentMonthWinners.length >= 10) {
    setIsAuthorized(true);
  } else {
    setIsAuthorized(false);
  }
};


  // Fetch leaderboard
  const fetchLeaderboard = async () => {
    const users = await getLeaderboard();
    setLeaderboardData(users);
  };

  useEffect(() => {
    fetchLeaderboard();
    fetchWinners();
  }, []);


// Auto-cycling usernames
useEffect(() => {
  if (result) return; // stop cycling while showing a result

  let interval;

  const cycle = () => {
    setIndex((prev) =>
      leaderboardData.length > 0 ? (prev + 1) % leaderboardData.length : 0
    );
  };

  const start = () => {
    interval = setInterval(cycle, 3000);
  };

  const stop = () => {
    if (interval) clearInterval(interval);
  };

  const handleVisibility = () => {
    if (document.hidden) {
      stop();
    } else {
      // resume cycling immediately
      cycle();
      start();
    }
  };

  start();
  document.addEventListener("visibilitychange", handleVisibility);

  return () => {
    stop();
    document.removeEventListener("visibilitychange", handleVisibility);
  };
}, [leaderboardData, result]);


// Clear result after 10s
useEffect(() => {
  if (!result) return;

  const timer = setTimeout(() => {
    setResult(null); // clears result -> cycling resumes
  }, 7000);

  return () => clearTimeout(timer);
}, [result]);


 return (
    <section className="relative">
      <div className="container mx-auto">
        <div className="flex flex-col gap-6 items-center">

{events.find(ev => ev.title?.toLowerCase() === "current event") && (
  (() => {
    const eq = events.find(ev => ev.title?.toLowerCase() === "current event");

 return (
  <div className="text-center">

    {/* Participants Section */}
    <div>
      <h2 className="text-4xl md:text-5xl font-bold mb-4">
        <span className="text-white">Participants List</span>{" "}
        <span className="text-[#5d6676]">– {eq.draw_month} Draw</span>
      </h2>

      <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
        All qualified users for the {eq.draw_month} prize draw. Check if your username is listed!
      </p>

      <p className="mt-3 text-lg font-bold text-violet-400">
        Total Participants: {leaderboardData.length.toLocaleString()}
      </p>
    </div>
  </div>
);

  })()
)}


        {/* Search */}
        <div className="flex gap-2 w-full max-w-md">
          <Input
            type="text"
            placeholder="Enter Stake Username"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSearch();
              }
            }}
          />
          <Button onClick={handleSearch}   className="bg-violet-500 hover:bg-violet-600 text-black font-bold px-4 py-2 rounded-xl shadow-lg text-sm">Search</Button>
        </div>

        {/* Animated Card */}
        <Card
          ref={cardRef}
          className="relative h-96 w-full max-w-3xl mx-auto overflow-hidden 
                    bg-gradient-to-br from-violet-900 via-black to-violet-950 
                    border border-violet-600 shadow-xl text-white p-6 rounded-2xl"
        >
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div
                key={`search-${result.username}-${result.eligible}`}
                initial={{ opacity: 0, x: -300 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 300 }}
                transition={{ duration: 0.8 }}
                className={`absolute inset-0 flex items-center justify-center font-extrabold text-3xl md:text-5xl text-center uppercase ${
                  result.eligible ? "text-green-400" : "text-red-400"
                }`}
              >
                {result.eligible
                  ? `${result.username} is eligible`
                  : `${result.username} is not eligible`}
              </motion.div>
            ) : shuffling && isInView ? (
              <div
                key="shuffling"
                className="absolute inset-0 flex items-center justify-center"
              >
                <img src="/xharry-logo.svg" alt="loader" className="h-48 w-48 animate-pulse" />
              </div>
            ) : winner ? (
              <motion.div
                key="winner"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="absolute inset-0 flex flex-col items-center justify-center text-center"
              >
                <span className="text-6xl md:text-7xl font-extrabold text-white uppercase">
                  {winner.name}
                </span>
                <span className="mt-4 text-4xl md:text-5xl font-bold text-emerald-400">
                  ₱{Number(winner.prize).toLocaleString()}
                </span>
              </motion.div>
            ) : (
              <motion.div
                key={leaderboardData[index]?.Stake_Username + "_cycle"}
                initial={{ opacity: 0, x: -300 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 300 }}
                transition={{ duration: 0.8, ease: "easeInOut" }}
                className="absolute inset-0 flex items-center justify-center text-6xl font-extrabold text-violet-300 uppercase text-center"
              >
                {leaderboardData[index]?.Stake_Username}
              </motion.div>
            )}
          </AnimatePresence>
        </Card>


       {/* Draw Controls / Winner Info */}
<div className="text-center">
  {!isAuthorized ? (
    <Dialog>
      <DialogTrigger asChild>
        <Button  className="bg-violet-500 hover:bg-violet-600 text-black font-bold px-4 py-2 rounded-xl shadow-lg text-sm">Draw Unlock</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">Admin Access</DialogTitle>
          <DialogDescription className="text-center">
            Enter the admin password to unlock the draw.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col space-y-4 mt-4">
          <input
            type="password"
            placeholder="Enter admin password"
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                if (passwordInput === ADMIN_PASSWORD) {
                  setIsAuthorized(true);
                } else {
                  toast.error("Wrong password!");
                }
              }
            }}
            className="border px-4 py-2 rounded-md w-full text-black"
          />
          <Button  className="bg-violet-500 hover:bg-violet-600 text-black font-bold px-4 py-2 rounded-xl shadow-lg text-sm"
            onClick={() => {
              if (passwordInput === ADMIN_PASSWORD) {
                setIsAuthorized(true);
              } else {
                  toast.error("Wrong password!");
              }
            }}
          >
            Unlock
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  ) : (
    <>
{selectedMonth === currentMonthKey && !countdown && !winner && leaderboardData.length > 0 && (
  <Button
    onClick={startDraw}
    disabled={filteredWinners.length >= 10}
    className="bg-violet-500 hover:bg-violet-600 text-black font-bold px-4 py-2 rounded-xl shadow-lg text-sm"
  >
    {filteredWinners.length >= 10
      ? "Event Completed - Wait for the Next Month Event  "
      : `🎲 Draw Winner #${filteredWinners.length + 1}`}
  </Button>
)}

      {countdown !== null && countdown > 0 && (
        <div className="mt-6 flex flex-col items-center">
          <Dice5 className="w-16 h-16 text-primary mb-3 animate-spin" />
          <p className="text-lg font-bold text-muted-foreground">
            Drawing in <span className="text-primary">{countdown}s</span>...
          </p>
        </div>
      )}

      {winner && (
        <Button
          onClick={() => setWinner(null)}
          className="bg-violet-500 hover:bg-violet-600 text-black font-bold px-4 py-2 rounded-xl shadow-lg text-sm"
        >
          Draw Again
        </Button>
      )}
    </>
  )}
</div>

        </div>
      </div>
    </section>
  );
};

export default LeaderboardSection;