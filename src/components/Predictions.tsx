import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getPrediction, hasActivePrediction } from "@/lib/winners2";
import { Stagger, StaggerItem, Tilt } from "@/components/ScrollEffects";

// shadcn/ui dialog
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function TIPredictions() {
  const [predictionData, setPredictionData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPred, setSelectedPred] = useState<any | null>(null);
  const [hasActiveBets, setHasActiveBets] = useState<boolean>(true); // ✅ new

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const users = await getPrediction();
      setPredictionData(users || []);
    } catch (err: any) {
      setError(err.message || "Failed to load predictions");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Check if there are active bets
  const checkActiveBets = async () => {
    const active = await hasActivePrediction();
    setHasActiveBets(active);
  };

  useEffect(() => {
    fetchLeaderboard();
    checkActiveBets(); // run check on mount
  }, []);

  useEffect(() => {
    if (!loading) {
      window.dispatchEvent(new Event("predictions-loaded"));
    }
  }, [loading]);

  if (!hasActiveBets) return null; // ✅ hide entire section if no active bet

  // Format Supabase timestamp nicely
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Calculate payout
const calcPayout = (stake: number, odds: number) => {
  const payout = stake * odds;
  return payout.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

  // ✅ Calculate combined odds for parlay dynamically
  const calcCombinedOdds = (parlay: any[]) => {
    if (!parlay || parlay.length === 0) return "0";
    const total = parlay.reduce(
      (acc, leg) => acc * parseFloat(leg.odds || "1"),
      1
    );
    return total.toFixed(2);
  };

  if (loading) return <p className="p-4">Loading predictions...</p>;
  if (error) return <p className="p-4 text-red-600">Error: {error}</p>;

  return (
    <section id = "predictions"  className="py-20 relative">
      <div className="text-center mb-12">
               <h2 className="text-4xl md:text-5xl font-bold mb-4">
             <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="text-white">My </span>
            <span className="text-[#5d6676]">Winning Picks</span>
          </h2>
        </h2>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Get my expert betting predictions and stay ahead of the game
        </p>
      </div>
      <Stagger className="flex flex-wrap justify-center gap-4 p-4" stagger={0.12}>
      {predictionData.map((pred, idx) => {
        // ✅ Use dynamic combined odds if parlay
        const combinedOdds =
          pred.type === "parlay" ? calcCombinedOdds(pred.parlay) : pred.odds;

        return (
          <StaggerItem key={idx} className="w-full max-w-lg">
          <Tilt max={6} className="rounded-2xl">
          <Card
            className="relative w-full max-w-lg 
             rounded-2xl overflow-hidden
             bg-gradient-to-br from-gray-900/70 to-gray-800/50 
             border border-purple-500/20 
             backdrop-blur-md
             shadow-md hover:shadow-purple-500/30
             transform-gpu transition-all duration-300 ease-out 
             hover:-translate-y-2 hover:scale-[1.02]"
          >
            <CardContent className="p-4 space-y-2">
              {pred.type === "parlay" ? (
                <>
                  <h2 className="text-lg font-semibold text-center">
                    Parlay Bet
                  </h2>
                   <div className="text-sm text-gray-600 text-center">
                    {pred.tournament}
                  </div>
         
                </>
              ) : (
                <>
                  <h2 className="text-lg font-semibold text-center">
                    Single Bet
                  </h2>
                  <div className="text-sm text-gray-600 text-center">
                    {pred.tournament}
                  </div>
                  <div className="font-bold text-center mt-2">
                    Odds: {pred.odds}
                  </div>
                </>
              )}
              {pred.betslip_url && (
                <div className="flex justify-center mt-2">
                  <img
                    src={pred.betslip_url}
                    alt="Betslip"
                   className="w-full h-[300px] object-cover rounded-lg shadow"
                  />
                </div>
              )}

              {/* Details Modal */}
              <Dialog>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full mt-2 hover:bg-purple-900 hover:text-white transition-colors duration-200"
                    onClick={() => setSelectedPred(pred)}
                  >
                    View Details
                  </Button>
                </DialogTrigger>
                {selectedPred && selectedPred.id === pred.id && (
                  <DialogContent className="w-full max-w-sm sm:max-w-lg max-h-[90vh] sm:max-h-[80vh] overflow-y-auto p-4">
                    <DialogHeader>
                      <DialogTitle>
                        {selectedPred.type === "parlay" ? (
                          <div className = "text-lg sm:text-xl md:text-2xl lg:text-3xl"style={{ textAlign: "center" }}>Parlay Bet</div>
                        ) : selectedPred.team_a && selectedPred.team_b ? (
                          `${selectedPred.team_a} vs ${selectedPred.team_b}`
                        ) : (
                          <div className = "text-lg sm:text-xl md:text-2xl lg:text-3xl"style={{ textAlign: "center" }}>Single Bet</div>
                        )}
                      </DialogTitle>
                      <DialogDescription  style={{ textAlign: 'center', color: "white"}}>
                        {selectedPred.tournament}
                      </DialogDescription>
                    </DialogHeader>

                    {selectedPred.type === "parlay" ? (
                      <>
                        {selectedPred.parlay?.map((leg: any, i: number) => (
                          <div key={i} className="mb-2">
                            <p>
                              {leg.match}<br />
                              <span style = {{color: "#5d6676"}}>{leg.pick}</span><br />
                              Odds: {leg.odds}
                            </p>
                            {leg.match_time && (
                              <p className="text-xs text-gray-500">
                                Scheduled: {formatDate(leg.match_time)}
                              </p>
                            )}
                          </div>
                        ))}
                        <p className="font-bold mt-2">
                  
                        </p>
                      </>
                    ) : (
                      <>
                        <div>
                          <p>
                            {selectedPred.match}<br />
                            <span style={{ color: "#5d6676" }}>
                              {selectedPred.pick}
                            </span>
                          </p>

                          {selectedPred.match_time && (
                            <div className="text-sm text-gray-600">
                              Scheduled: {formatDate(selectedPred.match_time)}
                            </div>
                          )}

                          <div>Odds: {selectedPred.odds}</div>
                        </div>
                      </>
                    )}

                    {/* ✅ Stake + Payout recalculated */}
   
                    {selectedPred.betslip_url && (
                      <div className="flex justify-center mt-4">
                        <img
                          src={selectedPred.betslip_url}
                          alt="Betslip"
                          className="w-full h-auto rounded-lg shadow"
                        />
                      </div>
                    )}
                  </DialogContent>
                )}
              </Dialog>
            </CardContent>
          </Card>
          </Tilt>
          </StaggerItem>
        );
      })}
      </Stagger>
    </section>
  );
}
