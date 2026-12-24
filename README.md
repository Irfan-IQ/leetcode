# SastraCode

Track your LeetCode progress, explore a shared directory of LeetCode handles, and compete with friends inside daily and weekly rooms.

- **Live Frontend**: Vercel (`frontend/`)
- **Live Backend**: Render (`backend/`)
- **Database**: MongoDB Atlas
- **Node version**: `24` (see `.nvmrc`)

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, React Router DOM, Tailwind CSS, Framer Motion, Axios, Socket.IO Client, Lucide React
- **Backend**: Node.js, Express, MongoDB, Mongoose, JWT (HTTP-only cookies), bcryptjs, Socket.IO, node-cron, Zod, express-rate-limit, undici

## Structure

```text
├── .github/workflows/ci.yml   # Backend syntax/tests + frontend typecheck/build
├── backend/
│   ├── src/
│   │   ├── config/            # env validation (fail-fast in prod) & MongoDB connection
│   │   ├── controllers/       # HTTP handlers
│   │   ├── jobs/              # node-cron priority sync & competition finalization
│   │   ├── middleware/        # JWT auth, structured request logger & error handling
│   │   ├── models/            # Mongoose schemas (incl. ProblemMeta cache, Competition)
│   │   ├── routes/            # Express route groups
│   │   ├── scripts/           # One-shot migrations (backfillUsernameLower.js)
│   │   ├── services/          # LeetCode GraphQL (LRU + DB cache), sync, rooms & competitions
│   │   ├── sockets/           # Socket.IO server
│   │   ├── utils/             # cache (LRU + singleflight), crypto, email (Resend), jwt, pagination
│   │   ├── app.js
│   │   └── server.js
│   ├── test/                  # Zero-dependency Node built-in tests (node --test)
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/        # Reusable UI & motion components
│   │   ├── lib/               # Axios client, API modules, auth & socket contexts
│   │   └── pages/             # Lazy-loaded app pages (Landing, Auth, Dashboard, Directory, Rooms, Profile, Settings)
│   ├── vercel.json
│   └── .env.example
└── render.yaml
```

## Features

- **Dashboard**: Connected LeetCode profile, solved stats, acceptance rate, difficulty breakdown, year-long submission heatmap, DB-backed recent accepted submissions, contest standing, and badges.
- **Directory (`/users`) vs. Accounts (`/u/:username`)**:
  - **`/users` (`/api/users`)** is the **public LeetCode handle watchlist** — anyone can browse tracked handles, while signed-in users can add/sync profiles (and only the linked owner or an admin can delete an entry).
  - **`/u/:username` (`/api/developers`)** serves **registered SastraCode account profiles** linked to their verified/unverified LeetCode connection.
- **LeetCode Ownership Verification**: Optional one-time bio token pasted into LeetCode's *About Me* section proves handle ownership. Room leaderboards clearly distinguish **Verified** (identity proven) from **Synced** / **Stale** / **Pending** / **Partial** (sync freshness).
- **Rooms**: Create public or private rooms, share/rotate invite links or 6-character codes, invite users directly (with a live NavBar invite badge), revoke pending invites, enforce `allowLateJoin`, transfer ownership, sync room members, and track Daily, Weekly (Monday–Sunday, DST-safe), and Overall leaderboards with live period countdowns, idempotent finalized winner history, and real-time Socket.IO updates.
- **Accounts**: Register, login (case-insensitive username or email), logout, persistent HTTP-only JWT cookie sessions, forgot/reset password via Resend email, profile editing (`http`/`https` avatar URLs), and password change.

## Local Development

### Backend

```bash
cd backend
cp .env.example .env   # set MONGODB_URI, JWT_SECRET, CORS_ORIGIN, FRONTEND_URL
npm install
npm run dev            # http://localhost:4000
npm test               # run Node built-in unit tests (no DB required)
```

For existing databases migrating to case-insensitive usernames, run once:

```bash
cd backend
node src/scripts/backfillUsernameLower.js
```

### Frontend

```bash
cd frontend
cp .env.example .env.local   # default proxies /api -> http://localhost:4000
npm install
npm run dev                  # http://localhost:5173
npm run typecheck
npm run build
```

## API Overview

- **Health & Live Dashboard**
  - `GET  /api/health` — service, MongoDB readiness, and latest sync timestamp/status
  - `GET  /api/dashboard/:username?` — cached live LeetCode dashboard (rate-limited: 30/min)
  - `POST /api/cache/clear` *(auth)* — clear in-memory dashboard cache
- **Auth & Account**
  - `POST /api/auth/register` *(10/hr)* | `/login` *(10/min)* | `/logout` | `/forgot-password` *(10/15min)* | `/reset-password` *(10/15min)*
  - `GET  /api/auth/me` | `GET /api/auth/check` *(auth)*
  - `PATCH /api/account/profile` *(auth)* | `POST /api/account/password` *(auth)*
- **LeetCode Connection** *(auth)*
  - `GET  /api/leetcode/preview?username=`
  - `POST /api/leetcode/connect` | `DELETE /api/leetcode/connect`
  - `POST /api/leetcode/verify/token` | `POST /api/leetcode/verify`
- **Tracked LeetCode Directory (`/api/users`)**
  - `GET  /api/users?q=&sort=&page=&limit=` — paginated (max 50), DB-sorted
  - `GET  /api/users/:id` | `/statistics` | `/activity` | `/badges` | `/dashboard` *(DB-backed, no live GraphQL)*
  - `POST /api/users` *(auth, 15/15min)* | `POST /api/users/:id/sync` *(auth, 15/min)* | `POST /api/users/sync-all` *(auth, 4/min)*
  - `DELETE /api/users/:id` *(auth, linked owner or admin; cascades submissions, logs & unlinks connection)*
- **Rooms (`/api/rooms`)**
  - `GET  /api/rooms/join/:inviteCode` — public invite preview
  - `GET  /api/rooms?page=&limit=` *(auth)* — owned, joined, paginated discover, and pending invitations
  - `POST /api/rooms` *(auth)* | `POST /api/rooms/join/:inviteCode` *(auth)* | `POST /api/rooms/join-code` *(auth)*
  - `GET/PATCH/DELETE /api/rooms/:id` *(auth)* | `POST /api/rooms/:id/leave` *(auth)*
  - `POST /api/rooms/:id/invite` *(auth)* | `DELETE /api/rooms/:id/invitations/:inviteId` *(auth)* | `POST /api/rooms/invitations/:inviteId/respond` *(auth)*
  - `POST /api/rooms/:id/rotate-invite` *(auth)* | `DELETE /api/rooms/:id/members/:userId` *(auth)* | `POST /api/rooms/:id/transfer-ownership` *(auth)* | `POST /api/rooms/:id/sync` *(auth)*
- **Registered Developer Profiles (`/api/developers`)**
  - `GET  /api/developers?q=&page=&limit=` — paginated (max 50)
  - `GET  /api/developers/by-username/:username` | `GET /api/developers/:id`

## Deployment

- **Render (`backend`)**: Root directory `backend`, build `npm install`, start `npm start`, health check `/api/health`. Required in production (server refuses to start if missing): `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET` (non-default), `CORS_ORIGIN`, `FRONTEND_URL`. Also set `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=none`, `SYNC_CRON=0 * * * *`, and for password reset emails set `RESEND_API_KEY` and `MAIL_FROM`.
- **Vercel (`frontend`)**: Root directory `frontend`, framework `Vite`, build `npm run build`, output `dist`. Set `VITE_API_URL` and `VITE_SOCKET_URL` to your Render backend URL (no trailing slash).
