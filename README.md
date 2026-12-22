# SastraCode

Track your LeetCode progress, explore a shared developer directory, and compete with friends inside daily and weekly rooms.

- **Live Frontend**: Vercel (`frontend/`)
- **Live Backend**: Render (`backend/`)
- **Database**: MongoDB Atlas

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, React Router DOM, Tailwind CSS, Framer Motion, Axios, Socket.IO Client, Lucide React
- **Backend**: Node.js, Express, MongoDB, Mongoose, JWT (HTTP-only cookies), bcryptjs, Socket.IO, node-cron, Zod

## Structure

```text
├── backend/
│   ├── src/
│   │   ├── config/        # env & MongoDB connection
│   │   ├── controllers/   # HTTP handlers
│   │   ├── jobs/          # node-cron sync & competition finalization
│   │   ├── middleware/    # JWT auth & error handling
│   │   ├── models/        # Mongoose schemas
│   │   ├── routes/        # Express route groups
│   │   ├── services/      # LeetCode GraphQL, sync, rooms & competitions
│   │   ├── sockets/       # Socket.IO server
│   │   ├── utils/         # crypto, jwt, cache, concurrency limiter
│   │   ├── app.js
│   │   └── server.js
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable UI & motion components
│   │   ├── lib/           # Axios client, API modules, auth & socket contexts
│   │   └── pages/         # Landing, Auth, Dashboard, Directory, Rooms, Profile, Settings
│   ├── vercel.json
│   └── .env.example
└── render.yaml
```

## Features

- **Dashboard**: Connected LeetCode profile, solved stats, acceptance rate, difficulty breakdown, year-long submission heatmap, recent accepted submissions, contest standing, and badges.
- **Directory**: Search, sort, add, sync, remove, and view public LeetCode profiles.
- **Rooms**: Create public or private rooms, share invite links or 6-character codes, invite users directly, sync room members, and track Daily, Weekly (Monday–Sunday), and Overall leaderboards with finalized winner history and real-time updates via Socket.IO.
- **Accounts**: Register, login, logout, persistent HTTP-only JWT cookie sessions, forgot/reset password, profile editing, and password change.

## Local Development

### Backend

```bash
cd backend
cp .env.example .env   # set MONGODB_URI, JWT_SECRET, CORS_ORIGIN, FRONTEND_URL
npm install
npm run dev            # http://localhost:4000
```

### Frontend

```bash
cd frontend
cp .env.example .env.local   # default proxies /api -> http://localhost:4000
npm install
npm run dev                  # http://localhost:5173
```

## API Overview

- `GET  /api/health` — service & MongoDB health check
- `POST /api/auth/register` | `/login` | `/logout` | `/forgot-password` | `/reset-password`
- `GET  /api/auth/me`
- `PATCH /api/account/profile` | `POST /api/account/password`
- `GET  /api/leetcode/preview?username=` | `POST /api/leetcode/connect` | `DELETE /api/leetcode/connect`
- `GET/POST /api/users` | `GET/DELETE /api/users/:id` | `GET /api/users/:id/dashboard` | `POST /api/users/:id/sync`
- `GET/POST /api/rooms` | `GET /api/rooms/join/:inviteCode` | `POST /api/rooms/join/:inviteCode` | `POST /api/rooms/join-code`
- `GET/PATCH/DELETE /api/rooms/:id` | `POST /api/rooms/:id/invite` | `POST /api/rooms/:id/sync` | `POST /api/rooms/:id/leave`
- `GET /api/developers` | `GET /api/developers/by-username/:username`

## Deployment

- **Render (`backend`)**: Root directory `backend`, build `npm install`, start `npm start`, health check `/api/health`. Set `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=none`, `CORS_ORIGIN`, `FRONTEND_URL`, and `SYNC_CRON=0 * * * *`.
- **Vercel (`frontend`)**: Root directory `frontend`, framework `Vite`, build `npm run build`, output `dist`. Set `VITE_API_URL` and `VITE_SOCKET_URL` to your Render backend URL (no trailing slash).
