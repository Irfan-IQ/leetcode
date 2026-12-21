# SastraCode — LeetCode Analytics Platform

A personal LeetCode analytics dashboard. The backend proxies LeetCode's public GraphQL endpoint (`POST https://leetcode.com/graphql`); the frontend renders stats, charts, heatmap, recent submissions, contest standing, and badges.

## Structure

- `backend/` — Node + Express + TypeScript GraphQL proxy, normalizer, and in-memory TTL cache.
- `frontend/` — Next.js (App Router) + Tailwind + Recharts + lucide-react dark-themed dashboard.

## GraphQL operations

Each operation lives in its own file under `backend/src/graphql/queries/`:

- `matchedUser` — profile, ranking, reputation, country, social links
- `submitStats` + `allQuestionsCount` — accepted + total submissions by difficulty, platform totals
- `userCalendar` — submission calendar, total active days, current streak
- `recentAcSubmissionList` — recent accepted problem titles and timestamps; difficulty is resolved with a per-slug `question` query
- `userContestRanking` — rating, global rank, contests attended, top %
- `badges` — earned badges

All queries are defensive: null fields are handled, partial failures are isolated per section, and the dashboard payload lists any `unavailable` sections.

## Run

### Backend

```bash
cd backend
cp .env.example .env     # set LEETCODE_USERNAME=<your-handle>
npm install
npm run dev
```

The backend listens on `http://localhost:4000` and exposes:

- `GET /api/health`
- `GET /api/dashboard` — uses `LEETCODE_USERNAME` from env
- `GET /api/dashboard/:username` — override user
- `POST /api/cache/clear`

### Frontend

```bash
cd frontend
cp .env.example .env.local   # BACKEND_URL=http://localhost:4000
npm install
npm run dev
```

The frontend listens on `http://localhost:3000` and rewrites `/api/*` to the backend. Visit `/` or `/?user=<username>`.

## Phase 2 — Multi-user directory

The app now supports a shared directory of LeetCode profiles with per-user dashboards.

### Database

Prisma is used as the ORM; dev defaults to SQLite (`file:./dev.db`) for zero-setup. To switch to Postgres, change `backend/prisma/schema.prisma` provider to `postgresql`, update `DATABASE_URL`, then:

```bash
cd backend && npx prisma migrate dev
```

Entities: `LeetCodeUser`, `UserStatistics`, `UserActivity` (unique per user + date), `UserBadge`, `SyncLog`.

### Sync

- Each add triggers a background sync. GraphQL calls go through a concurrency limiter (`SYNC_CONCURRENCY`, default 2).
- Retries with backoff on HTTP 429 / 5xx (`SYNC_RETRY_LIMIT`, default 3).
- A periodic scheduler refreshes every user every `SYNC_INTERVAL_MINUTES` (default 60).
- Failures on one user never block others; results are written to `SyncLog`.

### API

- `POST /api/users` `{ "username": "handle" }` — add user; 409 duplicate, 404 if LeetCode doesn't know them, 400 on invalid handle.
- `GET  /api/users?q=&sort=solved|ranking|recent` — list.
- `GET  /api/users/:id` / `:id/statistics` / `:id/activity` / `:id/badges` / `:id/dashboard`.
- `POST /api/users/:id/sync` — manual refresh.
- `DELETE /api/users/:id` — remove (cascades).

### Frontend

- `/` — personal dashboard from Phase 1 (unchanged).
- `/users` — directory with search, sort, Add User modal, per-card sync & remove, Sync-all, skeletons, empty state.
- `/users/:id` — per-user dashboard reusing the Phase 1 components. All data is scoped to the internal user id.

## Phase 3A — Platform accounts and LeetCode connection

### What's new

- Platform accounts: email + username + bcrypt-hashed password, cookie-backed sessions, log in / log out, profile update, password change.
- Connect LeetCode: preview a profile via GraphQL, claim a username, optional **bio-token ownership verification** (we issue a token, you paste it into your LeetCode "About me", we re-read it — no password ever asked).
- Developer profile: XP, level, rating, streaks, LeetCode stats, matches scaffold. Lives at `/u/[username]`.
- Routes: `/` landing, `/login`, `/register`, `/dashboard`, `/onboarding/connect`, `/settings`, `/users`, `/users/[id]`, `/u/[username]`.

### API

- `POST /api/auth/register` `{displayName,email,username,password}` → session cookie set, 201.
- `POST /api/auth/login` `{identifier,password}` — identifier is email or username.
- `POST /api/auth/logout` — invalidates current session.
- `GET /api/auth/me` — returns current user + LeetCode connection, or `{user:null}`.
- `PATCH /api/account/profile`, `POST /api/account/password` (invalidates all other sessions).
- `GET /api/leetcode/preview?username=` — fetch preview without saving.
- `POST /api/leetcode/connect` `{username}` — claim; adds to directory + triggers sync.
- `POST /api/leetcode/verify/token` — issue a verification token.
- `POST /api/leetcode/verify` — confirm the token is now in LeetCode About Me.
- `DELETE /api/leetcode/connect` — disconnect.
- `GET /api/developers`, `GET /api/developers/:id`, `GET /api/developers/by-username/:username`.

### Not in 3A (in later phases)

- Friends, requests, notifications — 3B.
- Daily challenges, XP transactions, achievements — 3C.
- 1v1 matches, rooms, websockets, rankings, Elo — 3D.

## Notes

- No credentials or cookies are used; only public profile data via GraphQL.
- Responses are cached for `CACHE_TTL_SECONDS` (default 300) in process memory.
- No mock data: every statistic originates from GraphQL or a clearly documented calculation (acceptance rate = total accepted submissions / total submissions × 100, both from `submitStats`).
- Multi-user support was intentionally left out of this phase; services are split so a future multi-user layer can reuse them.
