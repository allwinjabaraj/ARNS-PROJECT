# ARNS Travels - Production Bus Ticket Booking Platform

ARNS Travels is a full-stack, production-quality bus ticket booking platform built with **TypeScript**, **Node.js**, **Express**, **Prisma ORM**, **PostgreSQL**, **React**, and **Vite**.

Designed following **Clean Architecture** principles (separating Routes, Controllers, Services, Repositories, and Models) with strict security, real-time 10-minute concurrency seat locking, dynamic QR e-tickets, downloadable PDF boarding passes, 2-hour driver contact privacy disclosure, simulated live bus tracking, and real-time database revenue analytics.

---

## 🌟 Architecture & Feature Overview

- **Primary User Roles**: `PASSENGER` and `ADMIN` (Role-Based Access Control via JWT HTTP-only cookies).
- **Fleet & Staff Operations**: Admin CRUD for Drivers, Cleaners, Buses (Automated seat generation for Seater & Sleeper decks), Routes (Boarding & Dropping stops with landmarks), and Scheduled Trips.
- **Route Search & Filter**: Search departures by Source, Destination, Date, Bus Type (`SEATER`, `SLEEPER`, `AC_SLEEPER`, etc.), and Departure Window (`MORNING`, `AFTERNOON`, `EVENING`, `NIGHT`).
- **Interactive 2D Seat Map**: Multi-deck layout canvas supporting Lower/Upper Sleeper berths and Seater grids with distinct visual states (`AVAILABLE`, `SELECTED`, `LOCKED_BY_OTHER`, `BOOKED`).
- **Concurrency Seat Locking Engine**: Concurrency-safe 10-minute temporary seat reservation executed inside PostgreSQL database transactions (`$transaction`). Automatic cleanup of expired locks (`expiresAt <= NOW()`).
- **Booking & Mock Payment**: Passenger details manifest collection per seat, server-side fare recalculation, mock payment gateway simulation (`SUCCESS` vs `DECLINED`), and atomic booking confirmation.
- **PNR, QR & PDF Ticket**: Unique PNR generation (`ARNS-XXXXXXXX`), scannable QR ticket SVG, and client-side downloadable PDF boarding pass (`jspdf`).
- **Driver Contact Privacy Rule**: Driver contact details unlock strictly starting 2 hours prior to departure for verified confirmed ticket holders.
- **Simulated Live Bus Tracking**: Real-time progress bar (0%-100%), cruise speed indicator, and stop checkpoints calculated dynamically from trip schedule timestamps.
- **Admin Real Database Analytics**: Real-time database metrics for total revenue, confirmed bookings, overall seat occupancy rate, top performing routes, and bus type occupancy breakdown.

---

## 🚀 Quickstart: Running ARNS Travels Locally

### Prerequisites

- **Node.js**: v18.x or higher
- **PostgreSQL**: Local or cloud database instance (e.g. Supabase, Neon, or local Postgres)

### 1. Database Setup & Environment Variables

Create `.env` inside `server/`:

```env
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/arns_travels?schema=public"
JWT_SECRET="arns_production_super_secret_jwt_key_2026"
CORS_ORIGIN="http://localhost:5173"
```

### 2. Backend Server Setup

```bash
cd server
npm install
npx prisma db push
npx prisma db seed
npm run dev
```

The Express API server will start on `http://localhost:5000`.

### 3. Frontend Client Setup

```bash
cd client
npm install
npm run dev
```

The Vite dev server will start on `http://localhost:5173`.

---

## 🧪 Seeder Demo Credentials

| Role | Email | Password |
|---|---|---|
| **Passenger** | `passenger@arns.com` | `passenger123` |
| **System Admin** | `admin@arns.com` | `admin123` |

---

## 🛠️ Verification & Production Builds

### Backend TypeScript Compilation
```bash
cd server
npm run build
```

### Frontend Vite Production Build
```bash
cd client
npm run build
```

---

## 🔒 Security & Reliability Architecture

1. **Password Security**: Passwords hashed using `bcryptjs` with salt rounds = 10.
2. **JWT HTTP-Only Cookies**: Authentication tokens delivered in `HttpOnly`, `SameSite=lax` cookies to mitigate XSS attacks.
3. **Transaction Safety**: All booking confirmations, lock releases, and passenger registrations execute in PostgreSQL atomic transactions (`$transaction`).
4. **Driver Privacy**: Backend middleware prevents driver phone exposure outside the 2-hour departure window.
5. **Ownership Check**: Passengers can only view, track, or cancel their own bookings.
