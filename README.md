# AssetFlow 📦
**Enterprise Asset & Resource Management System**

AssetFlow is a centralized ERP platform designed to simplify and digitize how organizations track, allocate, and maintain physical assets and shared resources. Built to reduce manual tracking inefficiencies, it provides structured asset lifecycles, centralized resource booking with overlap prevention, and real-time operational visibility.

---

## 🚀 Tech Stack
* **Frontend:** React (Vite), TypeScript, Tailwind CSS, Zustand (State Management), React Router, Axios, Lucide React (Icons).
* **Backend:** Node.js, Express.js, TypeScript, Prisma ORM, JSON Web Tokens (JWT) & bcrypt.
* **Database:** PostgreSQL (Hosted on Neon).

---

## ✅ What's Built So Far

### Backend (100% Core Transaction Engine Complete)
The backend architecture is fully operational and secured with strict Role-Based Access Control (RBAC) across four tiers: `ADMIN`, `ASSET_MANAGER`, `DEPARTMENT_HEAD`, and `EMPLOYEE`.

* **Authentication & Authorization:** Secure email/password signup and login with JWT session validation.
* **Asset Directory:** Registration engine with auto-generated `AF-0000` tags and full lifecycle tracking (Available, Allocated, Maintenance, Lost, etc.).
* **Allocation Engine:** Strict conflict-resolution engine that completely prevents double-allocation of assets using Prisma database transactions.
* **Transfer Workflow:** Multi-step approval pipeline (Requested → Approved → Re-allocated) for currently held assets.
* **Resource Booking:** Time-slot reservation system with a server-side overlap validation engine for shared spaces.
* **Maintenance Management:** Approval-gated repair workflow that automatically locks and releases asset statuses.
* **Audit Cycles:** Structured verification system that automatically flags missing items and updates their status to `LOST` upon cycle closure.
* **Organization Setup:** Admin-only routes for departmental hierarchy creation and employee role promotion.

### Frontend (Infrastructure Initialized)
* **Project Architecture:** React + Vite initialized with TypeScript.
* **State Management:** Global Auth Store established using Zustand.
* **API Communication:** Global Axios interceptor configured to automatically attach JWTs to protected routes.
* **Routing & Layout:** React Router DOM implemented with a sleek, responsive `MainLayout` dark-themed ERP sidebar.

---

## 🚧 What's Next (To-Do List)

### Backend (Final Polish)
- [ ] **Super Admin Seed:** Write an `admin-seed.ts` script to inject the first `ADMIN` into the database (since standard signup only creates `EMPLOYEE`s).
- [ ] **Dashboard API:** Create endpoints to serve aggregated KPI data (e.g., total available assets, active bookings, overdue returns).
- [ ] **Activity Log API:** Implement a basic notification endpoint to fetch the recent audit trail.

### Frontend (UI Development)
- [ ] **Screen 1: Login / Signup** - Build the authentication forms and connect them to the Zustand store.
- [ ] **Screen 2: Dashboard** - Build the 6 KPI cards, overdue highlights, and quick action buttons.
- [ ] **Screen 3: Organization Setup** - Build the 3-tab Admin interface (Departments, Categories, Employee Directory).
- [ ] **Screen 4: Asset Directory** - Build the data table with search, filters, and lifecycle status badges.
- [ ] **Screen 5: Allocations & Transfers** - Build the assignment forms and transfer request/approval UI.
- [ ] **Screen 6: Resource Booking** - Build the visual timeline/calendar grid for meeting rooms and shared equipment.
- [ ] **Screen 7: Maintenance Management** - Build the request form and approval dashboard for technicians.
- [ ] **Screen 8: Asset Audit** - Build the verification interface for logging Missing/Damaged/Verified items.

---

## 🛠️ How to Run Locally

**1. Setup the Database**
* Add a `.env` file in the `/server` directory with your Neon `DATABASE_URL` and `JWT_SECRET`.
* Run `npx prisma generate` and `npx prisma db push`.

**2. Start the Backend**
```bash
cd server
npm run dev
