import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Navigation, Users, Car, Fuel, Wallet, Loader2 } from "lucide-react";
import { PlanInput, Vehicle } from "@/types/trip";

interface Props {
  onPlan: (data: PlanInput) => void;
  loading: boolean;
}

const vehicles: Vehicle[] = ["Bike", "Hatchback", "Sedan", "SUV"];
const defaultMileage: Record<Vehicle, number> = {
  Bike: 45,
  Hatchback: 18,
  Sedan: 15,
  SUV: 12,
};

export const PlanningForm = ({ onPlan, loading }: Props) => {
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");
  const [members, setMembers] = useState(2);
  const [vehicle, setVehicle] = useState<Vehicle>("Sedan");
  const [mileage, setMileage] = useState(15);
  const [budget, setBudget] = useState(10000);

  const handleVehicleChange = (v: Vehicle) => {
    setVehicle(v);
    setMileage(defaultMileage[v]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!source || !destination) return;
    onPlan({ source, destination, members, vehicle, mileage, budget });
  };

  return (
    <Card className="p-6 md:p-8 shadow-card border-0">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="source" className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" /> From
            </Label>
            <Input id="source" placeholder="e.g. Mumbai" value={source} onChange={(e) => setSource(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="destination" className="flex items-center gap-2">
              <Navigation className="h-4 w-4 text-secondary" /> To
            </Label>
            <Input id="destination" placeholder="e.g. Goa" value={destination} onChange={(e) => setDestination(e.target.value)} required />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="members" className="flex items-center gap-2">
              <Users className="h-4 w-4 text-secondary" /> Members
            </Label>
            <Input id="members" type="number" min={1} max={20} value={members} onChange={(e) => setMembers(+e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Car className="h-4 w-4 text-secondary" /> Vehicle
            </Label>
            <Select value={vehicle} onValueChange={(v) => handleVehicleChange(v as Vehicle)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {vehicles.map((v) => <SelectItem key={v} value={v}>{v}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="mileage" className="flex items-center gap-2">
              <Fuel className="h-4 w-4 text-primary" /> Mileage (km/L)
            </Label>
            <Input id="mileage" type="number" min={1} value={mileage} onChange={(e) => setMileage(+e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="budget" className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-primary" /> Budget (₹)
            </Label>
            <Input id="budget" type="number" min={0} step={500} value={budget} onChange={(e) => setBudget(+e.target.value)} required />
          </div>
        </div>

        <Button type="submit" variant="hero" size="lg" className="w-full" disabled={loading}>
          {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Planning your trip...</> : "Plan My Trip"}
        </Button>
      </form>
    </Card>
  );
};
