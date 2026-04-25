import { useEffect, useState } from "react";
import { useJsApiLoader } from "@react-google-maps/api";
import toast, { Toaster } from "react-hot-toast";
import { MapPin, Hotel, UtensilsCrossed, Camera, RotateCcw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApiKeyGate } from "@/components/ApiKeyGate";
import { PlanningForm } from "@/components/PlanningForm";
import { MapViewV3 } from "@/components/MapViewV3";
import { JourneyStats } from "@/components/JourneyStats";
import { RecommendationCards } from "@/components/RecommendationCards";
import { BudgetSummary } from "@/components/BudgetSummary";
import { supabase } from "@/integrations/supabase/client";
import { PlanInput, Recommendation, Recommendations, RouteInfo, Vehicle } from "@/types/trip";

const STORAGE_KEY = "gmaps_api_key";

const VEHICLE_SPEED: Record<Vehicle, number> = {
  Bike: 50,
  Hatchback: 60,
  Sedan: 70,
  SUV: 65,
};

const FALLBACK_WAYPOINTS = ["Delhi", "Nagpur", "Hyderabad", "Bangalore"];

const PlannerApp = ({ apiKey, onInvalidKey }: { apiKey: string; onInvalidKey: () => void }) => {
  const [plan, setPlan] = useState<PlanInput | null>(null);
  const [route, setRoute] = useState<RouteInfo | null>(null);
  const [recs, setRecs] = useState<Recommendations | null>(null);
  const [hotel, setHotel] = useState<Recommendation | null>(null);
  const [restaurant, setRestaurant] = useState<Recommendation | null>(null);
  const [loading, setLoading] = useState(false);

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: apiKey,
    id: "gmaps-script",
  });

  useEffect(() => {
    if (loadError) {
      toast.error("Invalid Google Maps API key. Please re-enter.");
      onInvalidKey();
    }
  }, [loadError, onInvalidKey]);

  const computeRoute = async (
    origin: string,
    destination: string,
  ): Promise<{ result: google.maps.DirectionsResult; via?: string }> => {
    const directionsService = new google.maps.DirectionsService();
    const tryRoute = async (waypoint?: string) =>
      directionsService.route({
        origin,
        destination,
        travelMode: google.maps.TravelMode.DRIVING,
        avoidFerries: true,
        waypoints: waypoint ? [{ location: waypoint, stopover: true }] : undefined,
      });

    try {
      return { result: await tryRoute() };
    } catch (err) {
      for (const wp of FALLBACK_WAYPOINTS) {
        try {
          return { result: await tryRoute(wp), via: wp };
        } catch {
          // continue
        }
      }
      throw err;
    }
  };

  const handlePlan = async (data: PlanInput) => {
    setLoading(true);
    setRoute(null);
    setRecs(null);
    setHotel(null);
    setRestaurant(null);
    try {
      const { result, via } = await computeRoute(data.source, data.destination);
      const legs = result.routes[0].legs;
      const distanceMeters = legs.reduce((sum, l) => sum + (l.distance?.value ?? 0), 0);
      const distanceKm = distanceMeters / 1000;
      const speed = VEHICLE_SPEED[data.vehicle] ?? 60;
      const durationHours = distanceKm / speed;

      if (via) toast(`No direct route — routed via ${via}.`, { icon: "🛣️" });

      setPlan(data);
      setRoute({ distanceKm, durationHours, result });

      const { data: aiData, error } = await supabase.functions.invoke("recommendations", {
        body: { source: data.source, destination: data.destination },
      });
      if (error) throw error;
      if (aiData?.error) throw new Error(aiData.error);
      setRecs(aiData);
      toast.success("Trip planned! Checkpoints are now on the map.");
    } catch (e: any) {
      console.error(e);
      toast.error(e?.message || "Could not plan the trip. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setPlan(null);
    setRoute(null);
    setRecs(null);
    setHotel(null);
    setRestaurant(null);
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const stayNights = route ? Math.max(1, Math.round(route.durationHours / 24)) : 1;

  return (
    <div className="min-h-screen gradient-soft">
      <Toaster position="top-center" />

      <header className="border-b border-border bg-background/80 backdrop-blur sticky top-0 z-10">
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl gradient-hero flex items-center justify-center">
              <MapPin className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold leading-none">Road Trip Planner v3</h1>
              <p className="text-xs text-muted-foreground mt-1">
                Route + hotel, restaurant & famous-place checkpoints on the map
              </p>
            </div>
          </div>
          {route && (
            <Button variant="outline" size="sm" onClick={reset}>
              <RotateCcw className="h-4 w-4" /> New Trip
            </Button>
          )}
        </div>
      </header>

      <main className="container py-8 space-y-8">
        {!route && (
          <section className="text-center space-y-3 max-w-2xl mx-auto pt-6">
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
              See every <span className="text-primary">checkpoint</span> on your route
            </h2>
            <p className="text-muted-foreground text-lg">
              Hotels, restaurants and famous places — pinned right on the map.
            </p>
          </section>
        )}

        <div className="max-w-3xl mx-auto">
          <PlanningForm onPlan={handlePlan} loading={loading} />
        </div>

        {route && plan && (
          <>
            <JourneyStats distanceKm={route.distanceKm} durationHours={route.durationHours} />
            <MapViewV3 directions={route.result} recs={recs} />

            {recs && (
              <div className="space-y-8">
                <RecommendationCards
                  title="Hotels"
                  icon={<Hotel className="h-5 w-5" />}
                  items={recs.hotels}
                  selected={hotel}
                  onSelect={setHotel}
                  unit="per night"
                />
                <RecommendationCards
                  title="Restaurants"
                  icon={<UtensilsCrossed className="h-5 w-5" />}
                  items={recs.restaurants}
                  selected={restaurant}
                  onSelect={setRestaurant}
                  unit="per person"
                />
                <RecommendationCards
                  title="Famous Places"
                  icon={<Camera className="h-5 w-5" />}
                  items={recs.places}
                  selected={null}
                  selectable={false}
                  unit="entry fee"
                />

                <BudgetSummary
                  distanceKm={route.distanceKm}
                  mileage={plan.mileage}
                  members={plan.members}
                  budget={plan.budget}
                  hotel={hotel}
                  restaurant={restaurant}
                  stayNights={stayNights}
                />
              </div>
            )}
          </>
        )}
      </main>

      <footer className="border-t border-border mt-12 py-6 text-center text-sm text-muted-foreground">
        Plan smarter road trips ✨
      </footer>
    </div>
  );
};

const Index3 = () => {
  const [apiKey, setApiKey] = useState<string | null>(() => localStorage.getItem(STORAGE_KEY));

  const handleApiKey = (key: string) => {
    localStorage.setItem(STORAGE_KEY, key);
    setApiKey(key);
  };

  const handleInvalidKey = () => {
    localStorage.removeItem(STORAGE_KEY);
    setApiKey(null);
  };

  if (!apiKey) return <ApiKeyGate onSubmit={handleApiKey} />;
  return <PlannerApp apiKey={apiKey} onInvalidKey={handleInvalidKey} />;
};

export default Index3;
