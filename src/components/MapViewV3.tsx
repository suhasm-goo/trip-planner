import { useEffect, useMemo, useRef, useState } from "react";
import { GoogleMap, DirectionsRenderer, Marker, InfoWindow } from "@react-google-maps/api";
import { Card } from "@/components/ui/card";
import { Recommendation, Recommendations } from "@/types/trip";

interface Props {
  directions: any | null;
  recs: Recommendations | null;
}

interface Poi {
  type: "hotel" | "restaurant" | "place";
  data: Recommendation;
  position: google.maps.LatLngLiteral;
}

const containerStyle = { width: "100%", height: "100%" };
const indiaCenter = { lat: 22.9734, lng: 78.6569 };

// Colored marker icons via Google's chart-style pin endpoint.
const ICON_URL: Record<Poi["type"], string> = {
  hotel: "https://maps.google.com/mapfiles/ms/icons/blue-dot.png",
  restaurant: "https://maps.google.com/mapfiles/ms/icons/orange-dot.png",
  place: "https://maps.google.com/mapfiles/ms/icons/green-dot.png",
};

const LABEL: Record<Poi["type"], string> = {
  hotel: "Hotel",
  restaurant: "Restaurant",
  place: "Famous Place",
};

export const MapViewV3 = ({ directions, recs }: Props) => {
  const mapRef = useRef<google.maps.Map | null>(null);
  const [pois, setPois] = useState<Poi[]>([]);
  const [active, setActive] = useState<number | null>(null);

  // Build a search-region bias around the route bounds.
  const routeBounds = useMemo(() => {
    if (!directions) return null;
    return directions.routes?.[0]?.bounds ?? null;
  }, [directions]);

  useEffect(() => {
    if (directions && mapRef.current && routeBounds) {
      mapRef.current.fitBounds(routeBounds);
    }
  }, [directions, routeBounds]);

  // Geocode each recommendation by name, biased to the route's bounding box.
  useEffect(() => {
    if (!recs || !directions || !window.google?.maps) {
      setPois([]);
      return;
    }
    const geocoder = new google.maps.Geocoder();
    const queue: { type: Poi["type"]; data: Recommendation }[] = [
      ...recs.hotels.map((d) => ({ type: "hotel" as const, data: d })),
      ...recs.restaurants.map((d) => ({ type: "restaurant" as const, data: d })),
      ...recs.places.map((d) => ({ type: "place" as const, data: d })),
    ];

    let cancelled = false;
    const collected: Poi[] = [];

    const run = async () => {
      for (const item of queue) {
        try {
          const res = await geocoder.geocode({
            address: item.data.name,
            bounds: routeBounds ?? undefined,
          });
          const loc = res.results?.[0]?.geometry.location;
          if (loc) {
            collected.push({
              type: item.type,
              data: item.data,
              position: { lat: loc.lat(), lng: loc.lng() },
            });
            if (!cancelled) setPois([...collected]);
          }
        } catch {
          // ignore individual geocode failures
        }
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [recs, directions, routeBounds]);

  return (
    <Card className="overflow-hidden shadow-card border-0 h-[480px] relative">
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={indiaCenter}
        zoom={5}
        onLoad={(m) => {
          mapRef.current = m;
        }}
        options={{ streetViewControl: false, mapTypeControl: false, fullscreenControl: false }}
      >
        {directions && (
          <DirectionsRenderer
            directions={directions}
            options={{
              polylineOptions: { strokeColor: "hsl(18, 88%, 55%)", strokeWeight: 5, strokeOpacity: 0.9 },
              suppressMarkers: false,
            }}
          />
        )}
        {pois.map((p, i) => (
          <Marker
            key={`${p.type}-${i}`}
            position={p.position}
            icon={ICON_URL[p.type]}
            title={`${LABEL[p.type]}: ${p.data.name}`}
            onClick={() => setActive(i)}
          />
        ))}
        {active !== null && pois[active] && (
          <InfoWindow position={pois[active].position} onCloseClick={() => setActive(null)}>
            <div className="max-w-[220px] text-sm">
              <div className="text-[10px] uppercase tracking-wide text-muted-foreground mb-1">
                {LABEL[pois[active].type]}
              </div>
              <div className="font-semibold text-foreground mb-1">{pois[active].data.name}</div>
              <div className="text-xs text-muted-foreground mb-1 line-clamp-3">
                {pois[active].data.description}
              </div>
              <div className="text-xs">
                ⭐ {pois[active].data.rating.toFixed(1)} · ₹
                {pois[active].data.estimatedPrice.toLocaleString("en-IN")}
              </div>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>

      {/* Legend */}
      <div className="absolute bottom-3 left-3 bg-background/95 backdrop-blur rounded-lg shadow-card px-3 py-2 text-xs space-y-1 border border-border">
        <div className="font-semibold text-foreground mb-1">Checkpoints</div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-500" /> Hotels
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-orange-500" /> Restaurants
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-green-500" /> Famous Places
        </div>
      </div>
    </Card>
  );
};
