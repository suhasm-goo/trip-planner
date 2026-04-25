import { Card } from "@/components/ui/card";
import { Wallet, Fuel, Hotel, UtensilsCrossed, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Recommendation, PETROL_PRICE } from "@/types/trip";
import { cn } from "@/lib/utils";

interface Props {
  distanceKm: number;
  mileage: number;
  members: number;
  budget: number;
  hotel: Recommendation | null;
  restaurant: Recommendation | null;
  stayNights: number;
}

export const BudgetSummary = ({ distanceKm, mileage, members, budget, hotel, restaurant, stayNights }: Props) => {
  const fuelCost = Math.round((distanceKm / mileage) * PETROL_PRICE);
  const hotelCost = hotel ? hotel.estimatedPrice * Math.max(1, stayNights) : 0;
  const restaurantCost = restaurant ? restaurant.estimatedPrice * members : 0;
  const total = fuelCost + hotelCost + restaurantCost;
  const exceeded = total > budget;
  const remaining = budget - total;

  const rows = [
    { icon: Fuel, label: "Fuel", detail: `${(distanceKm / mileage).toFixed(1)}L @ ₹${PETROL_PRICE}/L`, value: fuelCost },
    { icon: Hotel, label: "Hotel", detail: hotel ? `${hotel.name} × ${Math.max(1, stayNights)} night${stayNights > 1 ? "s" : ""}` : "Select a hotel", value: hotelCost },
    { icon: UtensilsCrossed, label: "Restaurant", detail: restaurant ? `${restaurant.name} × ${members} member${members > 1 ? "s" : ""}` : "Select a restaurant", value: restaurantCost },
  ];

  return (
    <Card className="p-6 md:p-8 shadow-card border-0">
      <div className="flex items-center gap-3 mb-5">
        <div className="h-11 w-11 rounded-2xl gradient-hero flex items-center justify-center">
          <Wallet className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <h3 className="text-xl font-bold">Budget Summary</h3>
          <p className="text-sm text-muted-foreground">Your trip cost breakdown</p>
        </div>
      </div>

      <div className="space-y-3 mb-5">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between p-3 rounded-xl bg-muted/50">
            <div className="flex items-center gap-3">
              <r.icon className="h-5 w-5 text-secondary" />
              <div>
                <div className="font-semibold">{r.label}</div>
                <div className="text-xs text-muted-foreground">{r.detail}</div>
              </div>
            </div>
            <div className="font-bold text-foreground">₹{r.value.toLocaleString("en-IN")}</div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between p-4 rounded-xl gradient-soft border border-border">
        <span className="font-bold text-lg">Total</span>
        <span className="font-bold text-2xl text-primary">₹{total.toLocaleString("en-IN")}</span>
      </div>

      <div
        className={cn(
          "mt-4 flex items-center gap-3 p-4 rounded-xl",
          exceeded ? "bg-destructive/10 text-destructive" : "bg-success/10 text-success",
        )}
      >
        {exceeded ? <AlertTriangle className="h-5 w-5 shrink-0" /> : <CheckCircle2 className="h-5 w-5 shrink-0" />}
        <div className="flex-1">
          <div className="font-semibold">
            {exceeded ? "Budget exceeded" : "Within budget"}
          </div>
          <div className="text-sm opacity-90">
            Budget: ₹{budget.toLocaleString("en-IN")} · {exceeded ? "Over by" : "Remaining"}: ₹{Math.abs(remaining).toLocaleString("en-IN")}
          </div>
        </div>
      </div>
    </Card>
  );
};
