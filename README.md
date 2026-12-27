# SproutQuest 🌱

**Build better habits, one small win at a time.**

SproutQuest is a full-stack habit and personal-routine app that turns daily progress into a garden-growing journey. Create habits and one-time todos, earn coins for completed work, collect flowers, and arrange your own garden.

## Screenshots

### Dashboard — Desktop
![SproutQuest desktop dashboard](docs/screenshots/dashboard-desktop.png)

### Dashboard — Mobile
![SproutQuest mobile dashboard](docs/screenshots/dashboard-mobile.png)

## Features

- **Account authentication** — register, log in, and log out with session-based authentication.
- **Personal onboarding** — set up your profile and choose your starting habits.
- **Habit management** — create, edit, and delete habits.
- **Daily tracking** — mark habits complete or undo a completion.
- **Progress tracking** — view current streaks, weekly activity, yearly activity, and growth points.
- **One-time todos** — add dated tasks, complete or undo them, and earn coins for finishing them.
- **Coin rewards** — earn 10 coins per habit completion and 15 coins per completed todo, subject to a shared cap of 50 earned coins in any rolling 24-hour window. Purchases do not count toward this earning cap.
- **Flower shop** — spend your coin balance on flowers; purchases update your persistent inventory.
- **Custom garden** — plant flowers from your collection, move them around your garden, and uproot them to return them to inventory.
- **Collection and achievements** — view owned flower varieties and track milestones based on live growth points and streak data.
- **Persistent data** — account, habits, completions, todos, coin ledger, flower inventory, and garden placements are stored in PostgreSQL.
- **Responsive interface** — dashboard and product pages adapt to desktop and mobile screens, with light and dark themes.

## Tech Stack

| Area | Technologies |
| --- | --- |
| Frontend | React, Vite, React Router |
| Styling | Tailwind CSS |
| Motion & icons | Motion, Lucide React |
| Backend | Node.js, Express |
| Database | PostgreSQL (Neon supported) |
| Authentication | Express sessions, bcrypt |
| Security | CSRF protection, Helmet, rate limiting |

## Getting Started

### Prerequisites

- Node.js (LTS recommended) and npm
- PostgreSQL database (a Neon database works)
- Git

### 1. Clone the repository

```bash
git clone https://github.com/yatharthrohida/SproutQuest.git
cd SproutQuest
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory using `.env.example` as a reference:

```env
NODE_ENV=development
DATABASE_URL=your_postgresql_connection_string
PORT=5000
CLIENT_URL=http://localhost:5173
SESSION_SECRET=your_long_random_secret
```

Use your own database connection string and a strong, randomly generated session secret. Do not commit either value.

Run the database migrations:

```bash
npm run migrate
```

Start the backend:

```bash
npm run dev
```

The API runs on `http://localhost:5000` by default.

### 3. Configure the frontend

Open a second terminal at the repository root:

```bash
npm install
```

For local development, the Vite configuration proxies API requests to the backend. The root `.env` file is optional; if needed, use `.env.example` as a reference.

Start the frontend:

```bash
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

## Useful Commands

### Frontend (repository root)

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production frontend build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run Oxlint |

### Backend (inside `server/`)

| Command | Description |
| --- | --- |
| `npm run dev` | Start the backend in watch mode |
| `npm start` | Start the backend |
| `npm run migrate` | Apply pending database migrations |
| `npm test` | Run backend unit tests (coin cap, date validation, streaks, and progress) |

## Project Structure

```text
SproutQuest/
├── docs/
│   └── screenshots/       # App screenshots
├── public/                # Public static assets
├── server/
│   ├── migrations/        # PostgreSQL schema migrations
│   └── src/
│       ├── config/        # Database, environment, and session config
│       ├── controllers/   # Request handlers
│       ├── middleware/    # Authentication and security middleware
│       ├── routes/        # API routes
│       ├── services/      # Database and business logic
│       └── utils/         # Shared backend utilities
├── src/
│   ├── assets/            # Frontend assets
│   ├── components/        # Reusable UI components
│   ├── context/           # React context
│   ├── utils/             # Date and habit helpers
│   ├── pages/             # Route-level pages
│   └── services/          # API client
├── .env.example
└── package.json
```

## Environment Variables

Backend secrets belong only in `server/.env`. The root `.env` is for frontend variables prefixed with `VITE_`; never put database credentials or session secrets in frontend environment variables.

See:
- [Frontend environment example](.env.example)
- [Backend environment example](server/.env.example)

## Database

The backend uses PostgreSQL. Schema changes are managed through numbered SQL files in `server/migrations/`. When setting up a fresh database, run `npm run migrate` from the `server/` directory before starting the app.

## Security Notes

- Never commit `.env` files, database URLs, or session secrets.
- Keep backend secrets on the server; Vite-exposed variables are public in the browser bundle.
- Use HTTPS and a strong session secret when deploying.

## Status

SproutQuest is an actively developed, working full-stack app. Authentication, onboarding, habit tracking, dated todos, coin rewards, flower purchases, the custom garden, collection, analytics, achievements, and account settings are implemented. The backend includes automated tests for rolling coin limits, date validation, streak calculations, and progress summaries. Visual regression checks and further polish remain ongoing.

---

Made with 🌱 by [Yatharth Rohida](https://github.com/yatharthrohida).
