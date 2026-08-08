### Frontend (Infrastructure Initialized)
# AssetFlow — Enterprise Asset & Resource Management

AssetFlow is a centralized ERP platform for tracking, allocating, booking, and maintaining physical assets and shared resources.

## Table of contents
- Overview
- Tech stack
- What’s implemented
- Local development
- Contributing

## 🚀 Tech stack
- Frontend: React (Vite) + TypeScript, Tailwind CSS, Zustand, React Router, Axios
- Backend: Node.js + Express + TypeScript, Prisma ORM
- Database: PostgreSQL (Neon suggested)

## ✅ What’s implemented
- Backend: core transaction engine, RBAC (ADMIN / ASSET_MANAGER / DEPARTMENT_HEAD / EMPLOYEE), authentication, asset lifecycle, allocation & transfer workflows, booking overlap validation, maintenance and audit flows.
- Frontend: project scaffolding with Vite + TypeScript, global auth store (Zustand), Axios setup, responsive layout and routes (work in progress).

## 🛠️ Local development

Prerequisites: Node 18+, npm, PostgreSQL connection (Neon or local)

1) Server

- Copy or create a `.env` in `server/` containing at least:

	- `DATABASE_URL=postgresql://...`
	- `JWT_SECRET=your_jwt_secret`

- Install and prepare:

```powershell
cd server
npm install
npx prisma generate
npx prisma db push
```

- Start the backend (development):

```powershell
npm run dev
```

2) Client

```powershell
cd client
npm install
npm run dev
```

3) (Optional) Seed an initial admin

If you have `ts-node` available, run the admin seed script:

```powershell
cd server
npx ts-node ./src/scripts/admin-seed.ts
```

If you prefer, create a `seed` npm script in `server/package.json` that runs the script via `ts-node` or `node` (after building).

## Contributing

- Open issues for bugs or enhancements and create PRs against `main`.
- Run linters and tests (if added) before submitting PRs.

