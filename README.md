# LeetCode Analytics Dashboard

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

## Notes

- No credentials or cookies are used; only public profile data via GraphQL.
- Responses are cached for `CACHE_TTL_SECONDS` (default 300) in process memory.
- No mock data: every statistic originates from GraphQL or a clearly documented calculation (acceptance rate = total accepted submissions / total submissions × 100, both from `submitStats`).
- Multi-user support was intentionally left out of this phase; services are split so a future multi-user layer can reuse them.
