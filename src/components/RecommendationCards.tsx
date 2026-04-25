import { Card } from "@/components/ui/card";
import { Star, Check } from "lucide-react";
import { Recommendation } from "@/types/trip";
import { cn } from "@/lib/utils";

interface Props {
  title: string;
  icon: React.ReactNode;
  items: Recommendation[];
  selected: Recommendation | null;
  onSelect?: (r: Recommendation) => void;
  selectable?: boolean;
  unit: string;
}

export const RecommendationCards = ({ title, icon, items, selected, onSelect, selectable = true, unit }: Props) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="h-9 w-9 rounded-xl gradient-teal flex items-center justify-center text-secondary-foreground">
          {icon}
        </div>
        <h3 className="text-xl font-bold">{title}</h3>
        {selectable && <span className="text-sm text-muted-foreground ml-2">Tap to select</span>}
      </div>
      <div className="flex gap-4 overflow-x-auto pb-3 scrollbar-hide -mx-4 px-4 snap-x snap-mandatory">
        {items.map((item, i) => {
          const isSelected = selected?.name === item.name;
          return (
            <Card
              key={i}
              onClick={() => selectable && onSelect?.(item)}
              className={cn(
                "min-w-[260px] max-w-[260px] p-4 shadow-card border-0 transition-smooth snap-start relative",
                selectable && "cursor-pointer hover:shadow-elegant hover:-translate-y-1",
                isSelected && "ring-2 ring-primary shadow-elegant",
              )}
            >
              {isSelected && (
                <div className="absolute -top-2 -right-2 h-7 w-7 rounded-full gradient-hero flex items-center justify-center shadow-elegant">
                  <Check className="h-4 w-4 text-primary-foreground" />
                </div>
              )}
              <div className="flex items-start justify-between gap-2 mb-2">
                <h4 className="font-bold text-base leading-tight flex-1">{item.name}</h4>
                <div className="flex items-center gap-1 shrink-0 bg-warning/10 px-2 py-0.5 rounded-full">
                  <Star className="h-3 w-3 fill-warning text-warning" />
                  <span className="text-xs font-semibold text-foreground">{item.rating.toFixed(1)}</span>
                </div>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-3 mb-3 min-h-[60px]">{item.description}</p>
              <div className="flex items-baseline justify-between pt-2 border-t border-border">
                <span className="text-xs text-muted-foreground">{unit}</span>
                <span className="text-lg font-bold text-primary">₹{item.estimatedPrice.toLocaleString("en-IN")}</span>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
