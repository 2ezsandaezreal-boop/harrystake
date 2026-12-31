import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import MonthlySection from "@/components/MonthlySection";
import SeasonalSection from "@/components/SeasonalSection";
import { getEvents } from "@/lib/winners2";

const LeaderboardSection = () => {
  const [activeTab, setActiveTab] = useState<"monthly" | "seasonal">("monthly");
  const [events, setEvents] = useState<any[]>([]);
  
  // Fetch events
  const fetchEvents = async () => {
    const data = await getEvents(); // should return ALL events
    if (data) setEvents(data);
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Check if current event exists
  const currentEventExists = events.some(ev => ev.title?.toLowerCase() === "seasonal draw");

  return (
    <section id="events" className="py-20 relative">
      <div className="container mx-auto px-4">
        {/* Tab Buttons */}
        <div className="flex justify-center gap-4 mb-8">
          <button
            className={`px-6 py-2 rounded-xl font-bold shadow ${
              activeTab === "monthly"
                ? "bg-violet-500 text-black"
                : "bg-violet-800 text-white"
            }`}
            onClick={() => setActiveTab("monthly")}
          >
            Monthly Draw
          </button>

          {/* Only show Seasonal tab if current event exists */}
          {currentEventExists && (
            <button
              className={`px-6 py-2 rounded-xl font-bold shadow ${
                activeTab === "seasonal"
                  ? "bg-violet-500 text-black"
                  : "bg-violet-800 text-white"
              }`}
              onClick={() => setActiveTab("seasonal")}
            >
              Seasonal Draw
            </button>
          )}
        </div>

        {/* Monthly Draw Tab */}
        {activeTab === "monthly" && (
          <div>
            <MonthlySection />
          </div>
        )}

        {/* Seasonal Draw Tab */}
        {activeTab === "seasonal" && currentEventExists && (
          <div className="text-center mt-10">
            <SeasonalSection />
          </div>
        )}
      </div>
    </section>
  );
};

export default LeaderboardSection;
