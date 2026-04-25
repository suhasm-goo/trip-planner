import { useEffect, useRef } from "react";
import { GoogleMap, DirectionsRenderer } from "@react-google-maps/api";
import { Card } from "@/components/ui/card";

interface Props {
  directions: any | null;
}

const containerStyle = { width: "100%", height: "100%" };
const indiaCenter = { lat: 22.9734, lng: 78.6569 };

export const MapView = ({ directions }: Props) => {
  const mapRef = useRef<google.maps.Map | null>(null);

  useEffect(() => {
    if (directions && mapRef.current) {
      const bounds = directions.routes[0].bounds;
      if (bounds) mapRef.current.fitBounds(bounds);
    }
  }, [directions]);

  return (
    <Card className="overflow-hidden shadow-card border-0 h-[420px]">
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={indiaCenter}
        zoom={5}
        onLoad={(m) => { mapRef.current = m; }}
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
      </GoogleMap>
    </Card>
  );
};
