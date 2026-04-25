
## 1. Bird's‑Eye View (One‑Slide Architecture)

```
 ┌────────────────────────────────────────────────────────────────────┐
 │                      USER's BROWSER (React + Vite)                 │
 │                                                                    │
 │   ┌───────────┐   ┌──────────────┐   ┌──────────────────────────┐  │
 │   │  Auth UI  │──►│ Planning Form│──►│   Map + Recommendations  │  │
 │   └─────┬─────┘   └──────┬───────┘   └────────────┬─────────────┘  │
 │         │                │                        │                │
 └─────────┼────────────────┼────────────────────────┼────────────────┘
           │                │                        │
           ▼                ▼                        ▼
   ┌──────────────┐  ┌──────────────┐        ┌──────────────┐
   │  SUPABASE    │  │ GOOGLE MAPS  │        │ SUPABASE EDGE│
   │  Auth + DB   │  │ Directions / │        │  FUNCTION    │
   │ (saved_trips,│  │ Geocoding /  │        │ recommendati │
   │  profiles)   │  │   Places     │        │     ons      │
   └──────────────┘  └──────────────┘        └──────┬───────┘
                                                    │
                                                    ▼
                                          ┌──────────────────┐
                                          │  LOVABLE AI      │
                                          │  (Gemini Model)  │
                                          └──────────────────┘
```

**3 external systems** power the app:
1. **Supabase** → user accounts + saved trips
2. **Google Maps** → real road routes + place coordinates
3. **Lovable AI (Gemini)** → smart hotel/restaurant/place suggestions

---

## 2. The Complete User Journey (Step by Step)

### Step 1 — Sign Up / Log In
**File:** `src/pages/AuthV4.tsx`

| Action | What happens behind the scenes |
|--------|-------------------------------|
| User enters email + password | `supabase.auth.signUp()` creates the account |
| Database trigger fires | `handle_new_user()` auto‑creates a row in `profiles` |
| Login | `supabase.auth.signInWithPassword()` returns a JWT session |
| Session stored | Supabase client keeps the JWT in browser storage |

**Security:** Row‑Level Security (RLS) ensures one user can never read another user's trips.

---

### Step 2 — Enter the Google Maps API Key
**File:** `src/components/ApiKeyGate.tsx`

- The user pastes their personal Google Maps key once.
- It is saved in `localStorage` (key: `gmaps_api_key`).
- `useJsApiLoader` loads the Google Maps JS SDK with that key.
- Required Google APIs: **Maps JavaScript, Directions, Places, Geocoding**.

---

### Step 3 — Fill the Planning Form
**File:** `src/components/PlanningForm.tsx`

User provides:
- **Source** & **Destination** (e.g., Mumbai → Goa)
- **Members**, **Vehicle**, **Mileage (km/L)**, **Budget (₹)**

Selecting a vehicle auto‑fills a sensible mileage default (Bike 45, Sedan 15, …).

On submit → `handlePlan(data)` runs in `Index4.tsx`.

---

### Step 4 — Calculate the Route (API Call #1)
**File:** `src/pages/Index4.tsx → computeRoute()`

```
Browser ──► Google Directions API
            "Drive from Mumbai to Goa"
       ◄── polyline + distance + duration
```

**Smart fallback logic** (handles cross‑country trips like Delhi → Chennai):
1. Try a **direct** route first.
2. If Google says "no route", retry by inserting a **waypoint** from
   `[Delhi, Nagpur, Hyderabad, Bangalore]` — one at a time — until one works.
3. Show a toast: *"No direct route — routed via Nagpur."*

**Then the app computes:**
```
distanceKm    = sum of all leg distances ÷ 1000
durationHours = distanceKm ÷ vehicleSpeed   (Bike=50, Sedan=70 …)
```

---

### Step 5 — Get AI Recommendations (API Call #2)
**File:** `supabase/functions/recommendations/index.ts`

```
Browser ──► Supabase Edge Function "recommendations"
            { source, destination }
                │
                ▼
            Lovable AI Gateway (Gemini 3 Flash)
                │
            Tool‑call enforced JSON:
            { hotels[5], restaurants[5], places[5] }
                │
       ◄── returned to browser
```

**Why an Edge Function?** It hides the `LOVABLE_API_KEY` server‑side — the
browser never sees it. Tool‑calling guarantees clean JSON (no parsing bugs).

Each item contains: `name, description, estimatedPrice (₹), rating`.

---

### Step 6 — Plot Checkpoints on the Map (API Call #3)
**File:** `src/components/MapViewV3.tsx`

This is the **magic that turns AI text into map pins**:

```
For every recommended hotel/restaurant/place:
   ┌───────────────────────────────┐
   │  Google Geocoding API         │
   │  "Taj Mahal Palace, Mumbai"   │
   │  ── biased to route bounds ── │
   │  → { lat: 18.92, lng: 72.83 } │
   └───────────────────────────────┘
                │
                ▼
   Drop a colored marker on the map
   🔵 Hotels  🟠 Restaurants  🟢 Famous Places
```

The route's bounding box is passed as a **bias** so geocoding picks the
*right* "Hotel Taj" (Mumbai) and not one in another country.

> ⚠️ **Local‑run note:** if checkpoints don't appear locally,
> Geocoding API is disabled or the local URL isn't on the key's referrer list.

---

### Step 7 — Budget Calculation (Pure Math, No API)
**File:** `src/components/BudgetSummary.tsx`

```
Fuel cost      = (distanceKm ÷ mileage) × ₹103
Hotel cost     = hotel.price  × stayNights
Food cost      = restaurant.price × members × meals
Total          = fuel + hotel + food
Status         = (total ≤ budget) ? "Within budget" : "Over budget"
```

Live recomputes whenever the user picks a different hotel/restaurant card.

---

### Step 8 — Save the Trip (API Call #4)
**File:** `src/pages/Index4.tsx → handleSaveTrip()`

```
Browser ──► Supabase: INSERT INTO saved_trips (user_id, source,
            destination, vehicle, distance_km, hotel_name, …)
```

RLS policy enforces `auth.uid() = user_id` — users only write their own rows.

---

### Step 9 — Profile & History
**File:** `src/pages/ProfileV4.tsx`

- `SELECT * FROM profiles  WHERE user_id = auth.uid()`  → editable details
- `SELECT * FROM saved_trips WHERE user_id = auth.uid()` → trip history
- Delete button → `DELETE FROM saved_trips WHERE id = ?`

---

## 3. End‑to‑End Sequence Diagram

```
USER          REACT APP        GOOGLE MAPS        EDGE FN          GEMINI AI       SUPABASE DB
 │                │                  │                │                  │                │
 │ Login          │                  │                │                  │                │
 │───────────────►│ signInWithPwd ───┼────────────────┼──────────────────┼───────────────►│
 │                │◄─── JWT session ─┼────────────────┼──────────────────┼────────────────│
 │ Plan trip      │                  │                │                  │                │
 │───────────────►│ Directions ─────►│                │                  │                │
 │                │◄─ route polyline─│                │                  │                │
 │                │ invoke("recommendations") ───────►│                  │                │
 │                │                  │                │ chat completion ►│                │
 │                │                  │                │◄── JSON tool ────│                │
 │                │◄── hotels/rest./places ───────────│                  │                │
 │                │ Geocode each ───►│                │                  │                │
 │                │◄── lat/lng ──────│                │                  │                │
 │                │ render markers   │                │                  │                │
 │ Save           │                  │                │                  │                │
 │───────────────►│ INSERT saved_trips ──────────────────────────────────────────────────►│
```

---

## 4. Key Talking Points for the Presentation

🎯 **Three‑API Orchestration** — Directions + AI + Geocoding combined in one fluid UX.

🛡️ **Security First** — JWT auth, RLS policies, AI key hidden in Edge Function.

🧠 **Smart Fallbacks** — Auto‑waypoints fix the "no direct route" Google bug.

💸 **Real Budgeting** — Live ₹ calculation tied to user's actual vehicle & mileage.

🗺️ **AI Text → Map Pins** — Gemini suggestions become real coordinates via Geocoding.

♻️ **Stateless Backend** — Edge Function holds zero state; perfectly scalable.

📈 **Iterative Versions (v1 → v4)** — Each route demonstrates a build milestone.

---

## 5. File → Responsibility Cheat Sheet

| Layer | File | Job |
|------|------|-----|
| Auth UI | `pages/AuthV4.tsx` | Email signup / login |
| Profile | `pages/ProfileV4.tsx` | Edit profile, view/delete trips |
| Main app | `pages/Index4.tsx` | Orchestrates route + AI + save |
| Form | `components/PlanningForm.tsx` | Collects trip inputs |
| Map | `components/MapViewV3.tsx` | Renders route + geocodes POIs |
| Cards | `components/RecommendationCards.tsx` | Selectable hotel/restaurant cards |
| Budget | `components/BudgetSummary.tsx` | Cost calculations |
| AI server | `supabase/functions/recommendations/index.ts` | Calls Gemini, returns JSON |
| DB client | `integrations/supabase/client.ts` | Auto‑generated Supabase SDK |

---

## 6. Demo Script (90 seconds)

1. **"Here's the login screen"** → sign in with email.
2. **"Now I plan Mumbai → Goa"** → fill form, click *Plan My Trip*.
3. **Point at the map** → "The orange line is from Google Directions."
4. **Point at the pins** → "Each marker is an AI suggestion that we
   geocoded into a real coordinate — blue=hotels, orange=restaurants, green=places."
5. **Click a hotel + restaurant card** → "Watch the budget update live."
6. **Click Save Trip** → switch to Profile → "It's stored, secured by RLS."
7. **Logout** → "Session ends, data stays safe in the cloud."

✅ End of demo.

---

## 7. Worked Examples (Real Inputs → Real Outputs)

### 🧪 Example A — Mumbai → Goa (Family of 4 in an SUV)

**User fills the form:**
```
Source:      Mumbai
Destination: Goa
Members:     4
Vehicle:     SUV
Mileage:     12 km/L
Budget:      ₹25,000
```

**Step 4 — Google Directions API call:**
```http
POST https://maps.googleapis.com/maps/api/directions
{ origin: "Mumbai", destination: "Goa", travelMode: "DRIVING" }
```
**Returns:**
```json
{ "distance": 591000,  "duration": 39600,  "polyline": "ynm{B…" }
```

**App calculates:**
```
distanceKm    = 591000 / 1000      = 591 km
durationHours = 591 / 65 (SUV)     = 9.1 hours
stayNights    = round(9.1 / 24)    = 1 night
```

**Step 5 — Edge Function calls Gemini, returns:**
```json
{
  "hotels": [
    { "name": "Taj Exotica Resort, Benaulim", "estimatedPrice": 12000, "rating": 4.7,
      "description": "Beachfront luxury resort in South Goa." },
    { "name": "Ginger Goa, Panjim",           "estimatedPrice": 3500,  "rating": 4.1,
      "description": "Affordable mid-range hotel near city centre." }
  ],
  "restaurants": [
    { "name": "Britto's, Baga",   "estimatedPrice": 800, "rating": 4.3,
      "description": "Iconic seafood shack on Baga beach." },
    { "name": "Vinayak Family Restaurant, Assagao", "estimatedPrice": 500, "rating": 4.5,
      "description": "Authentic Goan thali, locals' favourite." }
  ],
  "places": [
    { "name": "Dudhsagar Falls",      "estimatedPrice": 400, "rating": 4.6, "description": "..." },
    { "name": "Basilica of Bom Jesus","estimatedPrice": 0,   "rating": 4.5, "description": "..." }
  ]
}
```

**Step 6 — Geocoding turns names into pins:**
```
"Taj Exotica Resort, Benaulim" → { lat: 15.260, lng: 73.927 } 🔵
"Britto's, Baga"               → { lat: 15.557, lng: 73.751 } 🟠
"Dudhsagar Falls"              → { lat: 15.314, lng: 74.314 } 🟢
```

**Step 7 — User picks Ginger Goa + Vinayak. Live budget calc:**
```
Fuel    = (591 ÷ 12) × ₹103          = ₹5,074
Hotel   = ₹3,500 × 1 night           = ₹3,500
Food    = ₹500 × 4 members × 3 meals = ₹6,000
─────────────────────────────────────────────
Total                                = ₹14,574
Status: ✅ Within budget (₹25,000)
```

**Step 8 — Save Trip → row inserted in `saved_trips`:**
```sql
INSERT INTO saved_trips
  (user_id, source, destination, vehicle, members, mileage, budget,
   distance_km, duration_hours, hotel_name, restaurant_name)
VALUES
  ('a1b2-…', 'Mumbai', 'Goa', 'SUV', 4, 12, 25000,
   591, 9.1, 'Ginger Goa, Panjim', 'Vinayak Family Restaurant, Assagao');
```

---

### 🧪 Example B — Delhi → Chennai (Smart Fallback in Action)

**User fills:** Delhi → Chennai, Sedan, 2 members, Budget ₹40,000.

**First Directions call FAILS** (Google returns `ZERO_RESULTS` because of route gaps).

**App's fallback loop kicks in** (`Index4.tsx → computeRoute`):
```
Try waypoint = "Delhi"      → still fails
Try waypoint = "Nagpur"     → ✅ success!
```

Toast shown: 🛣️ *"No direct route — routed via Nagpur."*

**Returned route:**
```
distance      = 2,180 km
duration      = 2180 / 70 (Sedan) = 31.1 hours
stayNights    = round(31.1 / 24)  = 1 night  (likely 2 in real trip)
```

**Budget for 2 in a Sedan @ 15 km/L:**
```
Fuel = (2180 ÷ 15) × ₹103 = ₹14,968
Hotel (₹4,000 × 2 nights) = ₹8,000
Food (₹400 × 2 × 6 meals) = ₹4,800
─────────────────────────────────
Total                     = ₹27,768   ✅ Within ₹40,000
```

---

### 🧪 Example C — Bike Trip Bangalore → Ooty

| Field | Value |
|------|-------|
| Vehicle | Bike (speed 50, mileage 45 km/L) |
| Members | 2 |
| Distance returned | 270 km |
| Duration | 270 / 50 = **5.4 hrs** |
| Fuel cost | (270 ÷ 45) × 103 = **₹618** |
| Hotel (₹2,500 × 1) | ₹2,500 |
| Food (₹300 × 2 × 3) | ₹1,800 |
| **Total** | **₹4,918** |

> Demonstrates how **vehicle choice changes everything** — speed, mileage, and final cost all flow from one dropdown.

---

### 🧪 Example D — Auth + RLS in Action

**Two users, same database, complete isolation:**

```
User Alice (id = aaa-111)        User Bob (id = bbb-222)
   saved_trips:                     saved_trips:
   • Mumbai → Goa                   • Pune → Lonavala
   • Delhi → Manali                 • Chennai → Pondicherry
```

**Alice runs:** `SELECT * FROM saved_trips`
**RLS policy automatically rewrites it to:**
```sql
SELECT * FROM saved_trips WHERE user_id = auth.uid();   -- aaa-111
```
→ Alice sees **only her 2 trips**, never Bob's. No app code needed — the database enforces it.

---

### 🧪 Example E — Why Geocoding Must Be Enabled Locally

**Without Geocoding API:**
```
AI returns: "Taj Exotica Resort, Benaulim"
Geocoder call → ❌ REQUEST_DENIED
Result:        no marker drops on the map
```

**With Geocoding API enabled + `http://localhost:8080/*` in referrers:**
```
AI returns: "Taj Exotica Resort, Benaulim"
Geocoder    → ✅ { lat: 15.260, lng: 73.927 }
Result:     🔵 marker appears on the route
```

This is the #1 cause of "checkpoints missing in local but working in preview".

---

✅ **End of working document — ready to present!**

