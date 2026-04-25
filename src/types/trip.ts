export type Vehicle = "Bike" | "Hatchback" | "Sedan" | "SUV";

export interface PlanInput {
  source: string;
  destination: string;
  members: number;
  vehicle: Vehicle;
  mileage: number;
  budget: number;
}

export interface RouteInfo {
  distanceKm: number;
  durationHours: number;
  result: any;
}

export interface Recommendation {
  name: string;
  description: string;
  estimatedPrice: number;
  rating: number;
}

export interface Recommendations {
  hotels: Recommendation[];
  restaurants: Recommendation[];
  places: Recommendation[];
}

export const PETROL_PRICE = 103; // INR per litre
