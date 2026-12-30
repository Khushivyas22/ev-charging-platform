# Ampway — EV Charging Slot Booking Platform
**Live Demo (Preview Mode):** https://ev-charging-platform-bsemss2fg-vyaskhushi2222-9876.vercel.app

A full-stack **EV Charging Slot Booking** platform built with **8 Spring Boot microservices** (Netflix Eureka, OpenFeign, database-per-service MySQL) and a **React + TypeScript** web frontend.

---

## Architecture Overview

~~~text
React + Vite Frontend (ampway-frontend)
   │   (Vite dev proxy / future Spring Cloud Gateway via VITE_API_BASE_URL)
   ▼
┌──────────────────────────────────────────────────────────────────────┐
│                   Netflix Eureka Registry (:8761)                    │
└──────────────────────────────────────────────────────────────────────┘
   ├── user-service (:8081)              → ev_user_db
   ├── station-service (:8083)           → ev_station_db
   ├── vehicle-service (:8082)           → ev_vehicle_db      (Feign → user)
   ├── slot-booking-service (:8084)      → ev_slot_booking_db (Feign → user, vehicle, station)
   ├── charging-session-service (:8085)  → ev_session_db      (Feign → booking, vehicle, station)
   ├── billing-service (:8086)           → ev_billing_db      (Feign → user, session)
   └── feedback-service (:8087)          → ev_feedback_db     (Feign → user, station, session)
~~~

---

## Microservices Directory

| Service | Port | Database | REST Base Path | OpenFeign Dependencies |
| :--- | :---: | :--- | :--- | :--- |
| `eureka-server` | `8761` | — | `/` | Service Discovery Registry |
| `user-service` | `8081` | `ev_user_db` | `/users` | — |
| `vehicle-service` | `8082` | `ev_vehicle_db` | `/vehicles` | `user-service` |
| `station-service` | `8083` | `ev_station_db` | `/stations` | — |
| `slot-booking-service` | `8084` | `ev_slot_booking_db` | `/slot-bookings` | `user`, `vehicle`, `station` |
| `charging-session-service` | `8085` | `ev_session_db` | `/sessions` | `slot-booking`, `vehicle`, `station` |
| `billing-service` | `8086` | `ev_billing_db` | `/bills` | `user`, `charging-session` |
| `feedback-service` | `8087` | `ev_feedback_db` | `/feedbacks` | `user`, `station`, `charging-session` |

Every REST service supports standard CRUD endpoints: `GET /`, `GET /{id}`, `POST /`, `PUT /{id}`, and `DELETE /{id}`.

---

## Tech Stack

**Backend**
- Java 21, Spring Boot 4.2.1
- Spring Cloud Netflix Eureka (service discovery)
- Spring Cloud OpenFeign (inter-service validation)
- Spring Data JPA & MySQL (isolated DB per service)

**Frontend (`ampway-frontend`)**
- React 19, TypeScript, Vite 8
- Tailwind CSS v4, Framer Motion
- React Router v7, TanStack Query v5
- React Hook Form + Zod, Recharts, Lucide React

---

## Frontend Highlights

- **Explore Stations (`/`)** — Architectural EV hub directory with search, connector filter (`CCS2`, `Type 2 AC`, `CHAdeMO`), availability filter, tariff/power/rating sorting, and live ratings.
- **Station Detail & Slot Reservation (`/stations/:id`)** — Vehicle connector compatibility check and interactive time-slot picker that flags already-booked windows for the day.
- **Bookings & Live Sessions (`/bookings`)** — Manage reservations, launch charging sessions, track kWh/duration telemetry, and move directly to billing.
- **Billing & Receipts (`/billing`)** — Auto-calculates `unitsConsumed × ratePerUnit`, payment status tracking (`PAID` / `PENDING`), daily spend chart, and print-ready invoice receipt.
- **My Garage & Profile (`/garage`)** — Active driver switcher, profile onboarding backed by `user-service`, and EV garage management backed by `vehicle-service`.
- **Reviews & Feedback (`/feedback`)** — Rating summary, star distribution bars, and session-linked driver reviews.
- **Operations Overview (`/dashboard`)** — KPI strip, revenue chart, recent activity feed, and full station CRUD + status controls.
- **System Topology (`/system`)** — 8-service architecture view with live proxy health checks.
- **Dual Mode Support** — Runs in **Live API Mode** against ports `8081–8087` via Vite proxy, and offers a one-click **Demo Preview Mode** (`localStorage`-persisted seed data) when services are offline so reviewers can explore immediately.

---

## Local Setup

### Prerequisites
- Java 21, Maven
- MySQL 8+ (with databases: `ev_user_db`, `ev_vehicle_db`, `ev_station_db`, `ev_slot_booking_db`, `ev_session_db`, `ev_billing_db`, `ev_feedback_db`)
- Node.js 18+

### 1. Start Microservices (in order)
1. `eureka-server` (`:8761`)
2. `user-service` (`:8081`) and `station-service` (`:8083`)
3. `vehicle-service` (`:8082`)
4. `slot-booking-service` (`:8084`)
5. `charging-session-service` (`:8085`)
6. `billing-service` (`:8086`) and `feedback-service` (`:8087`)

Update MySQL credentials in each service's `src/main/resources/application.properties` if your local setup differs.

### 2. Start Frontend
~~~bash
cd ampway-frontend
npm install
npm run dev
~~~
Open `http://localhost:5173`. The Vite dev proxy forwards `/api/*` requests directly to ports `8761` and `8081–8087` without CORS issues.

> To route through a future API Gateway, set `VITE_API_BASE_URL` in `ampway-frontend/.env` (see `ampway-frontend/.env.example`).

---

## Screenshots
_Add screenshots of Home (`/`), Slot Booking (`/stations/:id`), Billing Receipt (`/billing`), and System Topology (`/system`) in `docs/screenshots/` and link them here._

---

## Planned Improvements
- Spring Cloud Gateway as a single entry point + unified CORS policy
- Spring Security with JWT authentication & role-based access (Driver / Admin)
- Docker Compose orchestration for one-command local startup
- Automated integration tests across Feign client boundaries
