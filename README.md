# Santa Cruz Bal Sabha CMS Admin

A production-ready **offline-first** Bal Sabha management system built with React 19, TypeScript, and Vite. All data is stored locally in **IndexedDB** via Dexie.js — no backend or database server required.

## Features

- **Dashboard** — Stats, attendance/result trends, top performers, birthday widget
- **Yuvak Manager** — CRUD, photo upload (compressed), search/filter, Excel import/export, QR codes, karyakarta assignment
- **Karyakarta Follow-up** — Yuvaks grouped under each karyakarta with collapsible cards
- **Attendance** — Daily marking, bulk attendance, monthly calendar, yearly percentages, QR scanner
- **Results** — Academic tracking with auto point awards, growth charts
- **Points & Leaderboard** — Rule-based scoring, monthly/yearly rankings, most improved
- **Birthdays** — Today, upcoming, and monthly views
- **Reports** — Export attendance, results, points, birthdays to Excel/CSV
- **Settings** — Sabha branding, dark mode, backup/restore, reset data

## Tech Stack

| Layer | Technology |
|-------|------------|
| UI | React 19, TypeScript, Tailwind CSS 4 |
| Build | Vite 6 |
| State | Zustand |
| Storage | Dexie.js (IndexedDB) |
| Forms | React Hook Form + Zod |
| Tables | TanStack Table |
| Charts | Recharts |
| Excel | SheetJS (xlsx) |
| Icons | Lucide React |
| PWA | vite-plugin-pwa |

## Getting Started

```bash
npm install
npm run dev
```

If `npm install` fails on Windows with esbuild postinstall errors, ensure `C:\Windows\System32` is in your PATH (so `cmd.exe` is available), or run:

```bash
npm install --ignore-scripts
node node_modules/esbuild/install.js
```

Open [http://localhost:5173](http://localhost:5173).

### Build for production

```bash
npm run build
npm run preview
```

## Point Rules

| Activity | Points |
|----------|--------|
| Attendance | 50 |
| Bring New Yuvak | 100 |
| White Shirt/T-Shirt | 50 |
| Discipline | 100 |
| Academic 85%+ | 200 |
| Academic 90%+ | 250 |
| Academic 95%+ | 369 |

Attendance percentage: `Present / Total Sabha × 100`

## Project Structure

```
src/
├── app/           # Layout, sidebar, navbar, error boundary
├── components/    # UI, forms, tables, charts, cards
├── pages/         # Feature pages
├── store/         # Zustand stores
├── services/      # Business logic & data access
├── database/      # Dexie schema
├── types/         # TypeScript interfaces
├── utils/         # Helpers (points, birthdays, images)
└── hooks/         # Custom React hooks
```

## Data Backup

Use **Settings → Export Backup** to download a JSON file with all data. Restore via **Import Backup**.

## License

Private — Santa Cruz Bal Sabha
