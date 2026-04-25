import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { KeyRound, MapPin } from "lucide-react";

interface Props {
  onSubmit: (key: string) => void;
}

export const ApiKeyGate = ({ onSubmit }: Props) => {
  const [key, setKey] = useState("");

  return (
    <div className="min-h-screen gradient-soft flex items-center justify-center p-4">
      <Card className="max-w-xl w-full p-8 shadow-elegant border-0">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-12 w-12 rounded-2xl gradient-hero flex items-center justify-center">
            <MapPin className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">India Road Trip Planner</h1>
            <p className="text-sm text-muted-foreground">Plan smart road trips across India</p>
          </div>
        </div>
        <div className="space-y-4">
          <div className="flex items-start gap-2 p-4 rounded-xl bg-muted">
            <KeyRound className="h-5 w-5 text-secondary mt-0.5 shrink-0" />
            <div className="text-sm text-muted-foreground">
              Enter your <strong className="text-foreground">Google Maps JavaScript API key</strong> to get started.
              Make sure <strong>Maps JavaScript API</strong>, <strong>Directions API</strong> and <strong>Geocoding API</strong> are enabled.
              Stored locally in your browser only.
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="apikey">Google Maps API Key</Label>
            <Input
              id="apikey"
              type="password"
              placeholder="AIza..."
              value={key}
              onChange={(e) => setKey(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && key.trim() && onSubmit(key.trim())}
            />
          </div>
          <Button
            variant="hero"
            size="lg"
            className="w-full"
            disabled={!key.trim()}
            onClick={() => onSubmit(key.trim())}
          >
            Start Planning
          </Button>
        </div>
      </Card>
    </div>
  );
};
