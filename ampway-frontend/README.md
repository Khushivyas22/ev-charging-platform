# Ampway — EV Charging & Slot Booking Frontend

Production-grade web frontend for the **Ampway** EV Charging Slot Booking platform, built to connect cleanly with 8 Spring Boot 4.2.1 (Java 21) microservices registered via Netflix Eureka and validated over OpenFeign.

## Tech Stack
- **React 19 + TypeScript + Vite 8**
- **Tailwind CSS v4** (Swiss-industrial design tokens)
- **Framer Motion** (shared-element `layoutId` pills, hero scroll parallax, drawers, spring toasts, `prefers-reduced-motion`)
- **React Router v7**
- **TanStack Query v5** (client-side relational joins, caching, mutation invalidation)
- **React Hook Form + Zod**
- **Recharts** (daily billing bar chart & revenue trajectory area chart)
- **Lucide React**

## Microservices Proxy Mapping
Because the Spring Boot controllers currently have no `@CrossOrigin` headers or API Gateway, `vite.config.ts` maps all 8 services cleanly to avoid CORS errors during development:

| Service | Port | MySQL DB | Proxy Prefix | Backend Path |
| :--- | :--- | :--- | :--- | :--- |
| `eureka-server` | `8761` | — | `/api/eureka` | `/` |
| `user-service` | `8081` | `ev_user_db` | `/api/users` | `/users` |
| `vehicle-service` | `8082` | `ev_vehicle_db` | `/api/vehicles` | `/vehicles` |
| `station-service` | `8083` | `ev_station_db` | `/api/stations` | `/stations` |
| `slot-booking-service` | `8084` | `ev_slot_booking_db` | `/api/slot-bookings` | `/slot-bookings` |
| `charging-session-service` | `8085` | `ev_session_db` | `/api/sessions` | `/sessions` |
| `billing-service` | `8086` | `ev_billing_db` | `/api/bills` | `/bills` |
| `feedback-service` | `8087` | `ev_feedback_db` | `/api/feedbacks` | `/feedbacks` |

To route through a future **Spring Cloud Gateway**, set `VITE_API_BASE_URL` in `.env` (see `.env.example`).

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

### Live API Mode vs. Demo Preview Mode
- **Live API Mode (default):** Calls the 8 Spring Boot microservices via the Vite dev proxy.
- **Demo Preview Mode:** If the backend services are offline (for example, when reviewers inspect the frontend standalone), a banner offers a one-click switch to Preview Mode backed by realistic seeded EV data persisted in `localStorage`. You can toggle modes anytime from the header pill or reset seeded data from the profile menu.

## Key Pages
- `/` — Explore Stations (editorial hero, live filters, connector/status sorting, ratings)
- `/stations/:id` — Station Detail & Slot Booking (occupied-slot check, vehicle compatibility)
- `/bookings` — Bookings & Live Sessions (dark telemetry focal card, lifecycle transitions)
- `/billing` — Billing & Invoices (auto-calculated `kWh × ₹/kWh`, spend chart, print-ready receipt)
- `/garage` — Active Driver Switcher & EV Garage (`user-service` & `vehicle-service`)
- `/feedback` — Verified Station Reviews & Rating Distribution
- `/dashboard` — Operations Overview & Station CRUD Management
- `/system` — 8-Service Topology & Live Proxy Health Ping

## Build for Production
```bash
npm run build
npm run preview
```

## Screenshots
_Add desktop and mobile screenshots here after deploying._
