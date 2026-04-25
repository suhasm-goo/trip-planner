# SmartTrip Planner — AI-Powered Road Trip Planning Web Application

> A full-stack web application that helps users plan budget-aware road trips between any two locations in India, with AI-powered hotel & restaurant recommendations, interactive Google Maps routing, and personal trip history.

**Live Preview:** https://id-preview--9da3067e-4f55-4858-bad9-188f51179904.lovable.app
**Tech Stack:** React 18 · TypeScript · Vite · Tailwind CSS · Supabase (Lovable Cloud) · Google Maps API · Google Gemini AI

---

## Table of Contents
1. [Problem Analysis](#1-problem-analysis)
2. [Project Design](#2-project-design)
3. [Project Implementation](#3-project-implementation)
4. [Project Report](#4-project-report)
5. [Communication & Team Contribution](#5-communication--team-contribution)

---

## 1. Problem Analysis

### 1.1 Problem Domain Identification & Analysis

**Domain:** Travel Technology & Trip Planning Systems.

Planning a road trip in India is a fragmented, manual process. Travellers typically juggle **4–5 different tools** to answer simple questions:

| Question | Tool typically used today |
|---|---|
| How far is it and how long will it take? | Google Maps |
| How much fuel will it cost? | Manual calculator / blog posts |
| Where should we eat / sleep mid-route? | TripAdvisor / Yelp / Reddit |
| Will it fit my budget for *N* people? | Spreadsheet |
| Where did we stay last time? | WhatsApp / memory |

**Identified Pain Points:**
- **No single source of truth** — distance, fuel, lodging and food are all in different apps.
- **Budget blindness** — Google Maps shows the route but never tells you whether the trip fits a ₹10,000 budget for 4 people in a Sedan.
- **Generic recommendations** — existing apps recommend hotels at the *destination*, not along the route.
- **No personalization or history** — there is no easy way to save, revisit and re-plan a previous trip.

**Target Users:** Indian road-trip travellers, families, friend groups, and weekend explorers using their own vehicle (Bike / Hatchback / Sedan / SUV).

### 1.2 Review of Existing Systems & Project Feasibility

**Comparison with existing systems:**

| Feature | Google Maps | MakeMyTrip | TripAdvisor | **SmartTrip (Ours)** |
|---|:---:|:---:|:---:|:---:|
| Route + distance | ✅ | ❌ | ❌ | ✅ |
| Fuel cost estimation | ❌ | ❌ | ❌ | ✅ |
| Per-member budget split | ❌ | ❌ | ❌ | ✅ |
| AI recommendations along route | ❌ | ❌ | ❌ | ✅ |
| Save & re-plan trips | ❌ | Partial | ❌ | ✅ |
| Free & no ads | Partial | ❌ | ❌ | ✅ |

**Technical Feasibility:** ✅ High — all required APIs (Google Maps Directions, Places, Geocoding) and AI gateways (Google Gemini via Lovable AI) are publicly accessible.
**Economic Feasibility:** ✅ High — built entirely on free tiers (Lovable Cloud, Google Maps free quota, Lovable AI free credits).
**Operational Feasibility:** ✅ High — runs as a static SPA + serverless edge functions; no servers to maintain.

---

## 2. Project Design

### 2.1 Objectives & Methodology of Proposed Work

**Primary Objectives:**
1. Provide a **one-stop dashboard** that takes source, destination, vehicle, members, mileage, and budget as input.
2. Render an **interactive map** with the route plus AI-suggested **hotel and restaurant checkpoints** along the way.
3. Compute **fuel cost, per-person cost, and budget status** in real time.
4. Allow authenticated users to **save trips** and review history from a personal **profile dashboard**.
5. Maintain strong **security** (Row-Level Security, no anonymous access to personal data).

**Methodology — Agile / Iterative SDLC** delivered in four versioned increments:

| Version | Route | Scope |
|---|---|---|
| v1 | `/` | Static planning form + budget calculator |
| v2 | `/v2` | Added Google Maps with route polyline |
| v3 | `/v3` | Added AI recommendations + checkpoint markers (hotel/restaurant) on map |
| **v4** | `/v4` | Added Email Authentication, Profile management, and Saved Trips history |

### 2.2 Relevance of Algorithms / Techniques

| Technique | Where it is used | Why it is relevant |
|---|---|---|
| **Google Directions API** (Dijkstra/A\* under the hood) | Computing route, distance, and duration | Industry-standard shortest-path on a real road graph |
| **Google Geocoding API** | Converting "Mumbai" → `(lat, lng)` | Required to plot AI text suggestions on the map |
| **Google Places API** | Finding real hotel/restaurant POIs | Ensures recommendations actually exist |
| **Google Gemini 2.5 Flash (LLM)** | Generating contextual hotel & restaurant suggestions | Adapts to vehicle type, members, budget — beyond static lists |
| **Fuel-Cost Formula** `cost = (distance / mileage) × fuelPrice` | `BudgetSummary.tsx` | Deterministic, transparent budget math |
| **Row-Level Security (RLS)** policies | Postgres `profiles` & `saved_trips` tables | Each user can only access their own rows |
| **JWT-based Auth** (Supabase Auth) | `AuthV4.tsx` | Stateless, secure session handling |

---

## 3. Project Implementation

### 3.1 Synchronization of Design & Implementation

The implementation **mirrors the design 1:1**:

```
Design Layer                Implementation File
─────────────────────────   ──────────────────────────────────
Planning Form           →   src/components/PlanningForm.tsx
Interactive Map (v3+)   →   src/components/MapViewV3.tsx
AI Recommendations      →   supabase/functions/recommendations/index.ts
Budget Calculator       →   src/components/BudgetSummary.tsx
Journey Stats           →   src/components/JourneyStats.tsx
Authentication          →   src/pages/AuthV4.tsx
Profile + History       →   src/pages/ProfileV4.tsx
Main Trip Planner       →   src/pages/Index4.tsx
Database (Postgres)     →   profiles, saved_trips tables (with RLS)
```

**Architecture Diagram (logical):**

```
┌─────────────────┐    HTTPS     ┌──────────────────────┐
│  React SPA      │ ───────────▶ │  Supabase (Cloud)    │
│  (Vite + TS)    │              │  • Auth (JWT)        │
│                 │              │  • Postgres + RLS    │
│  ├─ MapViewV3   │              │  • Edge Functions    │
│  ├─ AuthV4      │              │      └─ /recommendations
│  └─ ProfileV4   │              └─────────┬────────────┘
└────────┬────────┘                        │
         │ Maps JS / Places / Geocoding    │ Lovable AI Gateway
         ▼                                 ▼
   Google Maps API                   Google Gemini 2.5 Flash
```

### 3.2 Implementation & Demonstration of Modules

| # | Module | Description | Key Files |
|---|---|---|---|
| 1 | **Trip Planning Form** | Captures source, destination, vehicle, members, mileage, budget with validation. | `PlanningForm.tsx` |
| 2 | **Interactive Map** | Renders route + hotel (🏨) and restaurant (🍴) markers via Google Maps JS SDK. | `MapViewV3.tsx` |
| 3 | **AI Recommendation Engine** | Edge function calls Gemini to suggest a hotel & restaurant along the route. | `supabase/functions/recommendations/index.ts` |
| 4 | **Budget Calculator** | Computes fuel cost, total cost, per-person split, budget surplus/deficit. | `BudgetSummary.tsx` |
| 5 | **Authentication** | Email + password signup, login, logout with Supabase Auth. | `AuthV4.tsx`, `App.tsx` |
| 6 | **Profile Dashboard** | View/edit username, phone, hobbies; list & delete saved trips. | `ProfileV4.tsx` |
| 7 | **Trip Persistence** | Save planned trips to Postgres, scoped per user via RLS. | `Index4.tsx` + `saved_trips` table |
| 8 | **Database & Security** | `profiles` and `saved_trips` tables with `auth.uid() = user_id` RLS. | Supabase migrations |

**Demonstration Flow:**
1. Visit `/v4/auth` → sign up with email / password.
2. Land on `/v4` → fill the form (e.g. *Mumbai → Goa, Sedan, 4 members, 15 km/L, ₹10,000*).
3. See route on map + AI checkpoints + budget summary.
4. Click **Save trip** → trip is stored.
5. Visit `/v4/profile` → edit profile, view saved trips, logout.

---

## 4. Project Report

### 4.1 Organization & Structure of Project Report

The project is organised into clear, conventional layers:

```
trip-planner/
├── src/
│   ├── pages/              # Route-level screens (Index, Index4, AuthV4, ProfileV4)
│   ├── components/         # Reusable UI (PlanningForm, MapViewV3, BudgetSummary, …)
│   ├── components/ui/      # shadcn/ui primitives (Button, Card, Input, …)
│   ├── integrations/
│   │   └── supabase/       # Auto-generated client & types (DO NOT EDIT)
│   ├── types/trip.ts       # Shared TypeScript types
│   ├── hooks/              # Custom React hooks
│   └── index.css           # Design system tokens (HSL semantic colors)
├── supabase/
│   ├── functions/
│   │   └── recommendations/    # Edge function calling Gemini
│   └── config.toml
├── public/                 # Static assets
├── tailwind.config.ts      # Tailwind + design tokens
├── vite.config.ts
└── README.md               # ← this file
```

### 4.2 Compliance with Prescribed Report Format

This README follows the standard mini-project report sections:

- ✅ **Title & Abstract** — top of file
- ✅ **Problem Statement** — §1.1
- ✅ **Literature Review / Existing Systems** — §1.2
- ✅ **Objectives & Scope** — §2.1
- ✅ **Methodology / Algorithms** — §2.2
- ✅ **System Design & Architecture** — §3.1
- ✅ **Implementation Modules** — §3.2
- ✅ **Project Structure** — §4.1
- ✅ **Setup & Usage Instructions** — §6 (below)
- ✅ **Team & Communication** — §5
- ✅ **Future Scope & Conclusion** — §7

---

## 5. Communication & Team Contribution

### 5.1 Clarity & Organization of Presentation

**Presentation Strategy:**
- Live, in-browser demo using the published Lovable preview URL.
- Each version (`/`, `/v2`, `/v3`, `/v4`) is demonstrated in order to show **iterative growth**.
- Visual aids: architecture diagram (above), database schema, and screenshots of map + checkpoints.
- Q&A: code is open in the Lovable editor so any module can be opened on demand.

### 5.2 Contribution by Each Team Member

> Replace the placeholder names with your actual team members.

| Member | Role | Primary Contributions |
|---|---|---|
| **Member 1** | Frontend Lead | `PlanningForm`, `BudgetSummary`, `JourneyStats`, design system (Tailwind tokens) |
| **Member 2** | Maps & Integrations | `MapViewV3`, Google Maps/Places/Geocoding integration, checkpoint markers |
| **Member 3** | Backend & AI | Supabase schema, RLS policies, `recommendations` edge function, Gemini prompt design |
| **Member 4** | Auth & Profile | `AuthV4`, `ProfileV4`, saved-trips CRUD, session handling |
| **All members** | Testing, Documentation, Presentation | Manual QA across versions, README, demo script |

---

## 6. Setup & Usage Instructions

### Prerequisites
- **Node.js 18+** and **npm**
- A **Google Maps API key** with the following APIs enabled:
  - Maps JavaScript API
  - Directions API
  - Places API
  - **Geocoding API** (required for placing checkpoints on the map)
- For **local runs**, add `http://localhost:8080/*` to your API key's allowed referrers in Google Cloud Console.

### Local Setup
```bash
unzip trip-v4.zip -d trip-v4
cd trip-v4
npm install
npm run dev
```
Open **http://localhost:8080/v4/auth** → sign up → start planning.

### Available Routes
| Route | Purpose |
|---|---|
| `/v4/auth` | Sign up / log in |
| `/v4` | Plan a new trip (map + AI checkpoints + budget) |
| `/v4/profile` | Profile dashboard, saved trips, logout |

---

## 7. Future Scope & Conclusion

**Future Enhancements:**
- Multi-stop trips (more than one waypoint).
- Real-time fuel-price API integration.
- Booking deep-links to MakeMyTrip / Booking.com.
- Trip sharing via public link.
- Mobile app (React Native) reusing the same backend.

**Conclusion:**
SmartTrip Planner successfully unifies route planning, budget estimation, AI-driven recommendations, and personal trip history into a single, secure, web-based application — solving a real, everyday problem for Indian road-trip travellers while demonstrating mastery of modern full-stack web development, REST/serverless integration, generative AI, and database security.

---

*Built with ❤️ using React, Supabase (Lovable Cloud), Google Maps, and Google Gemini AI.*

