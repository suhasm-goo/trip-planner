import { Card } from "@/components/ui/card";
import { MapPin, Clock, Calendar } from "lucide-react";

interface Props {
  distanceKm: number;
  durationHours: number;
}

const formatStay = (hours: number) => {
  const days = hours / 24;
  // Round to nearest 0.5
  const rounded = Math.round(days * 2) / 2;
  if (rounded < 1) return "Same day trip";
  const isHalf = rounded % 1 === 0.5;
  if (isHalf) {
    const whole = Math.floor(rounded);
    return `${whole} and a half day${whole > 0 ? "s" : ""} stay`;
  }
  return `${rounded} day${rounded > 1 ? "s" : ""} stay`;
};

const formatDuration = (hours: number) => {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h}h ${m}m`;
};

export const JourneyStats = ({ distanceKm, durationHours }: Props) => {
  const items = [
    { icon: MapPin, label: "Distance", value: `${distanceKm.toFixed(0)} km`, color: "text-primary" },
    { icon: Clock, label: "Duration", value: formatDuration(durationHours), color: "text-secondary" },
    { icon: Calendar, label: "Recommended", value: formatStay(durationHours), color: "text-success" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {items.map((it) => (
        <Card key={it.label} className="p-5 shadow-card border-0">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-muted flex items-center justify-center">
              <it.icon className={`h-6 w-6 ${it.color}`} />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground font-medium">{it.label}</div>
              <div className="text-lg font-bold mt-0.5">{it.value}</div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};
