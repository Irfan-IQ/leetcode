# SastraCode — Codebase Audit & Idea Analysis

> **Audit Scope & Snapshot**
> - **Repository state**: `main` branch at commit `7358202` (`refactoring`)
> - **Files audited**: All 123 source/config files (excluding `.git/`, `node_modules/`, and `package-lock.json`) plus `README.md` and `render.yaml`
> - **Static checks run**:
>   - `node --check` on every file under `backend/src/` — **passed**
>   - `frontend` TypeScript check (`tsc --noEmit`) — **not executed** because `node_modules/` are not installed in this environment
>   - Automated tests / lint / build — **none exist** in the repository
> - **Constraint**: Read-only analysis; no existing source files were modified and nothing was committed or pushed.

---

## 1. Executive Summary

SastraCode is a well-structured, clean, small-to-medium MERN application (Express + MongoDB/Mongoose + Socket.IO + React 18/Vite/TypeScript/Tailwind/Framer Motion) that evolved from an earlier LeetCode dashboard & SQLite/Prisma prototype into a multi-user platform with **shared rooms and daily/weekly coding competitions**.

**The core architecture is solid and readable**, and the core flows (auth, connecting a LeetCode handle, directory management, creating/joining rooms via link or 6-character code, daily/weekly leaderboards, cron finalization, Socket.IO refresh) are implemented end to end.

However, **four major gaps currently separate the repository from a production-ready, trustworthy product**:

1. **Security & access-control gaps**: Mutating and destructive endpoints (`/api/users`, `DELETE /api/users/:id`, `/api/users/:id/sync`, `/api/cache/clear`) have **no authentication**, `JWT_SECRET` silently falls back to a hard-coded dev string even when `NODE_ENV=production`, and password reset has **no email transport** in production.
2. **Competition integrity gaps**: Room leaderboards rely on **only the latest 20 accepted submissions** from LeetCode (`fetchRecent(..., 20, true)`), **do not require account ownership verification** (anyone can claim someone else's LeetCode handle and win rooms), and **label sync success as `"Verified"`** in the UI—misleading users into thinking identity was verified.
3. **N+1 GraphQL & database performance bottlenecks**: Syncing or viewing a single dashboard fires **up to 20–26 uncached LeetCode HTTP requests** (including live GraphQL calls on every `/api/users/:id/dashboard` load!), with no HTTP timeout on `undici.request` and `3 × members.length` sequential/parallel `LeetCodeSubmission.find` queries on every room detail fetch.
4. **Unfinished gamification & leftover migration artifacts**: `XP`, `Level`, `Rating`, `Streak`, `Matches`, `Achievements`, and `Friend requests` are stored/displayed in the UI (`DashboardPage`, `DeveloperProfilePage`, `SettingsPage`), yet nothing in the backend ever updates them—so real users permanently see `Bronze · 0 XP · 0d streak` and `0 / 0 / 0 / —`.

---

## 2. Analysis of the Product Idea

### Strengths
- **Strong wedge over generic LeetCode trackers**: Plain stat viewers are commodities. **Social accountability via lightweight Rooms (invite link + 6-character code) with Daily/Weekly competitions and tie-breakers** (unique solved → Hard → Medium → earlier solve timestamp) directly matches how college cohorts, placement-prep squads, and friend groups actually stay consistent.
- **Low-friction onboarding**: Public invite previews (`/rooms/join/:inviteCode`) work before login, and room codes remove friction for WhatsApp/Discord sharing.
- **Appealing visual identity**: The bright playful UI (`#FFFDF5` background, purple/lime/coral/sky/yellow accents, Space Grotesk/Inter/JetBrains Mono) differentiates SastraCode from typical dark-mode coding dashboards.
- **Reasonable stack choice**: Single-repo MERN with Render (`backend/`) + Vercel (`frontend/`) + MongoDB Atlas keeps operational overhead low for a student/indie team.

### Strategic Risks & Weaknesses
- **Unofficial LeetCode GraphQL dependency**: LeetCode's GraphQL endpoint is undocumented, subject to Cloudflare/429 rate limiting, and can break or block datacenter IPs (like Render) without warning. Right now every user sync hits it heavily with zero shared problem cache and no fallback/circuit breaker.
- **20-submission ceiling breaks fair competitions**: LeetCode's `recentAcSubmissionList` returns at most the latest ~20 accepted submissions. During high-volume prep weeks (or if a user solves 25 problems before a sync), problems are **silently lost** and weekly/overall boards drift from reality. The competition model must explicitly account for this (more frequent incremental syncs + gap warnings + honest UI copy, or polling submission calendar deltas as a cross-check).
- **Competitive trust problem**: Without mandatory ownership verification (e.g., About Me token check) *and* a cool-down when switching linked LeetCode handles, a single user can link a friend's or top-ranked user's handle and sweep room leaderboards.
- **Two competing "directory" concepts**: The repo has both `/api/users` (public `LeetCodeUser` directory—shown in the NavBar) and `/api/developers` (`PlatformUser` directory—partially wired, only `/u/:username` is reachable). Clarifying whether SastraCode is a **personal tracker + community of SastraCode accounts** vs. an **anonymous LeetCode handle watchlist** will simplify both the schema and UX.
- **Visible placeholder gamification undermines credibility**: Showing `Bronze · 0 XP · 0d` right next to someone's 500+ solved problems makes the app look half-built. Either build the XP/streak/match-history engine properly or hide unimplemented metrics until ready.
- **No retention loop outside the web app**: Daily/weekly competitions need reminders (email/Discord/Telegram webhooks or browser push) when periods are about to end or when someone overtakes you.

---

## 3. What Is Already Implemented

### Backend (`backend/`)
| Area | Implemented Details | Key Files |
|---|---|---|
| **Server & Config** | Express 4 ESM app, `trust proxy`, CORS allowlist, `cookie-parser`, `1mb` JSON limit, MongoDB Atlas/local Mongoose 8 connection, graceful SIGTERM/SIGINT hook, Render blueprint | `backend/src/server.js`, `backend/src/app.js`, `backend/src/config/env.js`, `backend/src/config/database.js`, `render.yaml` |
| **Auth & Sessions** | Register, login (email or username), logout, `GET /api/auth/me`, `GET /api/auth/check`, HTTP-only JWT cookies + `Bearer` fallback, `bcrypt` (12 rounds), `tokenVersion`-based session invalidation, per-IP rate limits on login/register/reset (10 req per window) | `backend/src/routes/auth.js`, `backend/src/controllers/authController.js`, `backend/src/middleware/auth.js`, `backend/src/utils/jwt.js`, `backend/src/utils/crypto.js` |
| **Password Reset (Backend DB only)** | SHA-256 hashed tokens in `PasswordResetToken` with MongoDB TTL auto-expiry, generic response to prevent email enumeration, dev console + `devResetUrl` output when `NODE_ENV !== "production"` | `backend/src/models/PasswordResetToken.js`, `backend/src/controllers/authController.js` |
| **Account Management** | Update `displayName`, `bio`, `avatarUrl`, `profileVisible`, `friendsOpen`; change password (verifies current password, increments `tokenVersion`, re-issues cookie for current device) | `backend/src/routes/account.js`, `backend/src/controllers/accountController.js` |
| **LeetCode GraphQL Layer** | `undici` client and 6 GraphQL queries (`matchedUser`, `submitStats`, `userCalendar`, `badges`, `userContestRanking`, `recentAcSubmissionList` + `questionDifficulty`), plus service wrappers | `backend/src/services/graphql/client.js`, `backend/src/services/graphql/queries/*`, `backend/src/services/{profile,stats,activity,badges,contest,recent}.js` |
| **LeetCode Connection API** | Preview handle, connect handle (auto-creates `LeetCodeUser` directory doc and triggers background sync), disconnect, and bio-token ownership verification API (`issueToken`, `verify`) | `backend/src/routes/leetcode.js`, `backend/src/controllers/leetcodeController.js`, `backend/src/services/leetcodeConnection.js` |
| **Directory & Sync Engine** | Add/list/search/sort/get/sync/delete `LeetCodeUser` profiles, persist `UserStatistics`, `UserActivity`, `UserBadge`, `LeetCodeSubmission`, `SyncLog`; global concurrency limiter (`SYNC_CONCURRENCY`) and retry backoff for 429/5xx | `backend/src/routes/users.js`, `backend/src/controllers/usersController.js`, `backend/src/services/userDirectory.js`, `backend/src/services/sync.js`, `backend/src/utils/limit.js` |
| **Dashboards & Cache** | Live cached dashboard (`GET /api/dashboard/:username?` + `POST /api/cache/clear`), DB-backed directory dashboard (`GET /api/users/:id/dashboard`), individual sub-endpoints (`statistics`, `activity`, `badges`), `TtlCache`, `/api/health` DB readiness probe | `backend/src/routes/index.js`, `backend/src/controllers/dashboardController.js`, `backend/src/services/dashboard.js`, `backend/src/services/userDashboard.js`, `backend/src/utils/cache.js` |
| **Developer Profiles API** | List public `PlatformUser` profiles, fetch by username or ID joined with linked LeetCode stats | `backend/src/routes/developers.js`, `backend/src/controllers/developersController.js`, `backend/src/services/developerProfile.js` |
| **Rooms & Invitations** | Create public/private rooms with unique 6-char `code` + 12-byte base64url `inviteCode`; list owned/joined/discover/pending invitations; public invite preview; join via link or code; direct username invite & accept/decline; update settings; delete room (cascades competitions, results, invitations, members); leave; remove member; ownership transfer API; room member sync | `backend/src/routes/rooms.js`, `backend/src/controllers/roomsController.js`, `backend/src/services/roomService.js`, `backend/src/models/{Room,RoomMember,RoomInvitation}.js` |
| **Competitions & Scheduler** | Timezone-aware daily & ISO-week (Mon–Sun) windows; unique-`titleSlug` deduplicated scoring; tie-breakers (solved → Hard → Medium → earlier `lastSolveAt`); joint winners; hourly profile sync cron (`SYNC_CRON`) and 15-min competition finalization cron; persisted `Competition` & `CompetitionResult` history | `backend/src/services/competitionService.js`, `backend/src/jobs/scheduler.js`, `backend/src/models/{Competition,CompetitionResult}.js` |
| **Real-Time (Socket.IO)** | Cookie / handshake-token auth, `user:<id>` personal channel (`room:invited`), `room:<id>` channel (`room:updated`, `room:deleted`) with private-room membership check | `backend/src/sockets/index.js` |

### Frontend (`frontend/`)
| Area | Implemented Details | Key Files |
|---|---|---|
| **Routing & App Shell** | 15 React Router routes + 404 fallback, Framer Motion page transitions (`AnimatePresence`), `MotionConfig reducedMotion="user"`, `ErrorBoundary`, `ToastProvider`, `IntroSequence` (session-gated splash), responsive sticky `NavBar` + mobile bottom tab bar, `Footer`, Vercel SPA rewrite | `frontend/src/App.tsx`, `frontend/src/components/{NavBar,Footer,IntroSequence,ErrorBoundary,Toast,RequireAuth,Motion}.tsx`, `frontend/vercel.json` |
| **Design System** | Bright playful theme tokens (`bg: #FFFDF5`, purple/coral/lime/sky/yellow/pink), component utility classes (`.card`, `.btn-primary`, `.btn-ghost`, `.btn-danger`, `.pill`, `.input`, `.skeleton`), `prefers-reduced-motion` support | `frontend/tailwind.config.ts`, `frontend/src/index.css`, `frontend/index.html` |
| **Auth & Onboarding Pages** | Split-screen `AuthShell`, Login (with `location.state.from` redirect preservation), Register, Forgot/Reset Password pages, LeetCode preview & connect stepper | `frontend/src/pages/{LoginPage,RegisterPage,ForgotPasswordPage,ResetPasswordPage,OnboardingConnectPage}.tsx`, `frontend/src/components/AuthShell.tsx` |
| **Landing & Personal Dashboard** | Hero with sample preview card & mini heatmap, 6 feature cards, rooms banner; authenticated dashboard with ProfileCard, StatsGrid, year-long Heatmap, DifficultyChart, RecentList, ContestCard, BadgesCard, reconnect CTA if directory doc was deleted | `frontend/src/pages/{LandingPage,DashboardPage}.tsx`, `frontend/src/components/{ProfileCard,StatsGrid,Heatmap,DifficultyChart,RecentList,ContestCard,BadgesCard}.tsx` |
| **Directory & Profiles** | Search/sort directory cards, AddUserModal, ConfirmDialog, individual LeetCode profile dashboard (`/users/:id`), public SastraCode developer profile (`/u/:username`) | `frontend/src/pages/{UsersPage,UserDashboardPage,DeveloperProfilePage}.tsx`, `frontend/src/components/{UserCard,AddUserModal,ConfirmDialog}.tsx` |
| **Rooms UI** | Room list (pending invitations, owned/joined, public discover), join-by-code form, CreateRoomModal, public invite landing (`/rooms/join/:inviteCode`), RoomDetailPage with Daily/Weekly/Overall leaderboards, Members/Invite/Remove, History, Settings, Delete, Leave, copy invite link/code, live Socket.IO refresh | `frontend/src/pages/{RoomsPage,RoomDetailPage,JoinRoomPage}.tsx`, `frontend/src/components/CreateRoomModal.tsx`, `frontend/src/lib/{roomsApi,socketContext}.tsx` |
| **Settings** | Edit profile (display name, avatar URL, bio, visibility toggles), change password, view/change/disconnect LeetCode link | `frontend/src/pages/SettingsPage.tsx` |

### README Accuracy Check
`README.md` accurately describes the tech stack, folder layout, deployment targets, and main feature areas, with a few discrepancies:
- Lists `POST /api/auth/forgot-password` and password reset without noting that **no email delivery is configured** in production.
- Lists `GET /api/developers` and `GET /api/developers/by-username/:username`, though the Directory UI uses `/api/users` and **never calls `GET /api/developers`**.
- Omits existing endpoints from the API overview: `GET /api/dashboard/:username?`, `POST /api/cache/clear`, `GET /api/auth/check`, `POST /api/leetcode/verify/token`, `POST /api/leetcode/verify`, `GET /api/users/:id/{statistics,activity,badges}`, `GET /api/developers/:id`, `POST /api/rooms/invitations/:inviteId/respond`, `DELETE /api/rooms/:id/members/:userId`, `POST /api/rooms/:id/transfer-ownership`.
- Minor drift vs git history: `ad487da` commit message says rate limits are `8/min` login and `5/hour` register, whereas `backend/src/routes/auth.js` currently sets `10/min` and `10/hour` (and `10/15min` for reset).

---

## 4. What Is Remaining (Unfinished, Missing, or Broken)

### A. Unfinished / Half-Wired Features
| Item | Evidence | What Needs to Be Done |
|---|---|---|
| **Password reset email delivery** | `backend/src/controllers/authController.js:139-142` only logs the link and returns `devResetUrl` when `!config.isProd`. In production, requests return `200` and **send nothing**. | Integrate an email provider (Resend, Brevo, Postmark, SES, or SMTP/Nodemailer) with env vars documented in `.env.example` & `render.yaml`. |
| **Email verification on signup** | No verification token/flag on `PlatformUser`. Any email address can register. | Add `emailVerified` flag + verification email flow (especially before adding email notifications). |
| **LeetCode ownership verification UI & enforcement** | Backend endpoints (`POST /api/leetcode/verify/token`, `POST /api/leetcode/verify`) and frontend methods (`authApi.issueVerifyToken`, `authApi.verifyLeetCode`) exist, **but `OnboardingConnectPage.tsx` and `SettingsPage.tsx` removed the UI completely**. `connectLeetCode` allows multiple unverified users to connect the same handle (`backend/src/services/leetcodeConnection.js:36`). | Restore the bio-token verification step in onboarding & settings, enforce unique claimed verified handles (including a re-check inside `verifyLeetCodeOwnership`), and optionally require verified handles for ranked rooms. |
| **XP, Level, Rating, Streak & Achievements engine** | `PlatformUser` stores `xp`, `level`, `rating`, `streakCurrent`, `streakLongest`; `DashboardPage.tsx:105-110` and `DeveloperProfilePage.tsx:71-75` display them; `developerProfile.js:51-53` returns hardcoded `{ total: 0, won: 0, lost: 0, winRate: null }`, `achievements: []`, `recentMatches: []`. **Nothing ever writes to these fields.** | Either define and implement computation jobs (XP from solves/wins, level tiers, synced streak from LeetCode calendar, real match/win history from `CompetitionResult`) or remove them from the UI until ready. |
| **Friend requests & `friendsOpen` toggle** | `SettingsPage.tsx:96` exposes `"Accept friend requests"`, persisted to `PlatformUser.friendsOpen`, with **no Friend model, routes, or UI anywhere**. | Implement friend requests/following or remove the non-functional toggle. |
| **Room feature gaps (backend exists or flag stored, UI/logic missing)** | - `allowLateJoin` is saved & shown in invite preview (`roomService.js:57,182`), **never enforced** in `joinRoomDoc` or `respondInvitation`.<br>- `transferOwnership` exists in backend (`routes/rooms.js:25`) & `roomsApi.ts`, **no UI button**.<br>- `admin` role is supported in checks, **no promote/demote UI**.<br>- `RoomInvitation` enum includes `"revoked"`, **no cancel/revoke invite route or UI**.<br>- `RoomSettingsTab` (`RoomDetailPage.tsx`) only edits `name`, `description`, `visibility`, `maxMembers`—not `timezone`, `competitionType`, `allowLateJoin`, `allowHistoricalScoring`.<br>- No regenerate/rotate `inviteCode` or `code` feature if a link leaks.<br>- `RoomDetailPage.tsx` shows Daily/Weekly/Overall tabs even when `room.competitionType` is `"daily"` or `"weekly"` only.<br>- Non-members viewing a public room at `/rooms/:id` see `"Sync members"` (`RoomDetailPage.tsx:213`, which 403s) and **no `"Join room"` CTA**. | Wire missing logic and controls, or simplify flags to match shipped behavior. |
| **Global invitation notifications** | `room:invited` is only listened to inside `RoomsPage.tsx:67-76`. No unread invite badge in `NavBar`, and no toast when invited while on `/dashboard` or `/users`. | Move the `room:invited` listener to `SocketProvider`/`App` and show a badge count on the Rooms nav item. |
| **Sync gap detection** | `LeetCodeUser` defines `syncGapDetected` and `syncGapNote`, never populated or surfaced. | Compare calendar submission deltas vs captured `LeetCodeSubmission` counts and flag gaps when >20 AC submissions occurred between syncs. |
| **Discarded LeetCode data fields** | GraphQL queries fetch `upcomingBadges`, `medal`, `dccBadges`, `activeYears`, `streak`, `totalParticipants`, `badge`, `aboutMe`, `school`, `company`, `jobTitle`, `githubUrl`, `twitterUrl`, `linkedinUrl`—most are **not stored in MongoDB** so `userDashboard.js` returns `null` (and `0` for per-difficulty submission counts). | Persist the fields actually displayed by `ProfileCard`, `StatsGrid` (streak!), `ContestCard` (badge!), and `BadgesCard`, or trim unused fields from the GraphQL queries. |
| **Competition period UX** | `RoomDetailPage` doesn't show a live countdown to period end (`endsAt`), doesn't clearly distinguish "Overall (since joining)" from lifetime LeetCode solved, doesn't show full `history[].results` (only winners + runner-up), and doesn't emit Socket.IO update after cron finalizes winners. | Add countdown timer, expandable competition results modal/drawer, clear period/scoring explanations, and emit `room:updated` on finalization. |
| **Unused / dead API surface** | `frontend/src/lib/api.ts` exports `fetchDashboard` and `clearCache` (unused). Backend exposes `GET /api/auth/check`, `GET /api/developers`, `GET /api/developers/:id`, `GET /api/users/:id/{statistics,activity,badges}` (all unused by the frontend). | Either connect `/api/developers` to a community tab/search or prune unused endpoints and helpers. |

### B. Confirmed Bugs & Semantic Mismatches
| Severity | Bug | Exact Location | Details |
|---|---|---|---|
| **High** | **`acceptedSubmissions` stores total submissions** | `backend/src/services/sync.js:130` | Saves `acceptedSubmissions: stats.submissions.all`, which is `totalSubmissionNum`, not `acSubmissionNum` (`stats.js` doesn't return `acSubs`). |
| **High** | **Misleading `"Verified"` badge in leaderboards** | `backend/src/services/sync.js:204`, `backend/src/services/competitionService.js:148`, `frontend/src/pages/RoomDetailPage.tsx:544` | `submissionDataStatus === "verified"` only means the latest submission sync succeeded—it has nothing to do with `LeetCodeConnection.verified` (bio-token ownership). Unverified handles display a green **`Verified`** pill. |
| **High** | **Non-atomic win counter / double-increment risk** | `backend/src/services/competitionService.js:274-296` | `finalizeExpiredCompetitions` runs `CompetitionResult.findOneAndUpdate(..., { $setOnInsert }, { upsert: true })` and unconditionally follows with `RoomMember.updateOne(..., { $inc: { dailyWins: 1 } })`. If a crash occurs before `comp.save()` (or two instances run the cron simultaneously), winners' win totals get incremented twice. |
| **Medium** | **Retroactive rows for late joiners in finalization** | `backend/src/services/competitionService.js:219,264` | Uses current `members` without filtering `m.joinedAt < comp.endsAt`, recording `0`-solve results (or retroactive wins if `allowHistoricalScoring: true`) for users who joined after a period closed. |
| **Medium** | **Orphaned documents on directory delete** | `backend/src/controllers/usersController.js:155-160` | Deletes `UserStatistics`, `UserActivity`, `UserBadge`, and `LeetCodeUser`, but leaves `LeetCodeSubmission` docs, `SyncLog` docs, and dangling `LeetCodeConnection.leetcodeUserId` references behind. |
| **Medium** | **DST boundary off-by-one-hour bug** | `backend/src/services/competitionService.js:45-49` | `localMidnightUtc` computes offset at the UTC guess instead of iteratively adjusting across spring-forward/fall-back transitions, which can shift `startsAt`/`endsAt` by 1 hour on DST change days. |
| **Medium** | **Timezone change desyncs active competitions** | `backend/src/controllers/roomsController.js:111`, `backend/src/services/competitionService.js:239-250` | Updating `room.timezone` doesn't update already-created active `Competition` docs, so `periodKey`/`endsAt` stay tied to the old timezone until expiry. |
| **Medium** | **Case-sensitive username checks** | `backend/src/controllers/authController.js:57,81`, `backend/src/controllers/roomsController.js:186`, `backend/src/services/developerProfile.js:57`, `backend/src/services/userDirectory.js:57` | `email` is lowercased, but `username` is stored/queried case-sensitively. `"Alice"` and `"alice"` can register separately; invites and `/u/:username` fail on casing mismatches. |
| **Medium** | **Admin role hierarchy gap** | `backend/src/controllers/roomsController.js:161-176` | Only blocks removing the `owner`; an `admin` can remove other `admin`s. |
| **Medium** | **`maxMembers` shrinkage & `timezone` validation** | `backend/src/controllers/roomsController.js:26-35,107-115` | `update` allows setting `maxMembers` lower than the current member count and accepts any string up to 60 chars as `timezone` (invalid values silently fall back to `UTC` inside `competitionService.js`). |
| **Medium** | **Non-atomic `maxMembers` enforcement** | `backend/src/services/roomService.js:196-205`, `backend/src/controllers/roomsController.js:243-252` | `countDocuments` followed by `create`/`upsert` can race and exceed `maxMembers` under concurrent joins. |
| **Low** | **Stale `null` submission difficulty** | `backend/src/services/sync.js:179-192` | If `QUESTION_DIFFICULTY_QUERY` transiently fails on first insert, `difficulty` stays `null` forever once the problem scrolls past the latest 20 AC submissions. |
| **Low** | **Dark-theme leftover styles & contrast failures** | `frontend/src/pages/{JoinRoomPage,ResetPasswordPage,RoomDetailPage,UserDashboardPage,DeveloperProfilePage,OnboardingConnectPage}.tsx`, `frontend/src/components/ErrorBoundary.tsx`, `frontend/public/favicon.svg` | Bright white UI still contains dark-mode classes: `text-amber-300` on `bg-amber-500/10` (`JoinRoomPage.tsx:118`), `text-red-300` (`ResetPasswordPage.tsx:39`), `text-red-400` & `text-amber-400` (`RoomDetailPage.tsx`), `text-black` on purple (`OnboardingConnectPage.tsx:140,162`), and the old emerald green `favicon.svg` instead of the purple `Logo.tsx` mark. |
| **Low** | **Missing error handling / UX guards** | `frontend/src/pages/UserDashboardPage.tsx:38-51`, `frontend/src/pages/SettingsPage.tsx:66-70`, `frontend/src/components/ConfirmDialog.tsx:32` | `doSync`/`doRemove` and `disconnect` lack `try/catch` + toast feedback (and `disconnect` lacks confirmation); `ConfirmDialog` closes on backdrop click even while `busy` is `true`. |
| **Low** | **Leftover code & minor bugs** | `frontend/src/lib/authContext.tsx:1`, `frontend/src/components/CreateRoomModal.tsx:6`, `frontend/src/components/Toast.tsx:73`, `frontend/src/components/Motion.tsx:4` | Unused `"use client";` directive (Next.js leftover), unused `EASE_OBSIDIAN` import in `CreateRoomModal.tsx`, `ease` prop passed to a `type: "spring"` transition in `Toast.tsx` (ignored by Framer Motion), theme-stale naming `EASE_OBSIDIAN`. |

### C. Missing Engineering Foundations
- **Automated tests**: Zero unit, integration, or E2E tests (critical gaps: `competitionService` tie-breakers/DST/idempotency, auth/tokenVersion, room permissions).
- **Linting & formatting**: No ESLint, Prettier, or root scripts; `tsconfig.json` doesn't enable `noUnusedLocals` or `noUnusedParameters`.
- **CI/CD**: No `.github/workflows` to run syntax checks, `tsc --noEmit`, `vite build`, or tests on PRs.
- **Observability**: Only `console.log`/`console.error`; no structured request logger (`pino`/`morgan`), no error tracking (e.g., Sentry), no sync-job health metrics or alerting.
- **Startup env validation**: `env.js` does not fail fast on missing critical production env vars (`MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN`, `FRONTEND_URL`).
- **Node version / local dev ergonomics**: No `.nvmrc` / root README quickstart script.

---

## 5. Security & Access-Control Audit

| Severity | Finding | Location | Risk & Recommended Fix |
|---|---|---|---|
| **Critical** | **Unauthenticated mutating/destructive routes** | `backend/src/routes/users.js:6-14`, `backend/src/routes/index.js:8` | Anyone on the internet can call `POST /api/users`, `DELETE /api/users/:id` (wiping tracked users including linked accounts' directory entries!), `POST /api/users/:id/sync`, and `POST /api/cache/clear`. Require `requireAuth` (and ownership/admin checks for `DELETE`) and consider removing/protecting `/api/cache/clear`. |
| **Critical** | **Hardcoded `JWT_SECRET` fallback in production** | `backend/src/config/env.js:28` | If `JWT_SECRET` is missing in prod, tokens are signed with `"dev-jwt-secret-change-in-production"`, allowing full account impersonation. Throw at startup when `isProd && !process.env.JWT_SECRET`. |
| **High** | **No rate limiting on GraphQL-triggering routes** | `backend/src/routes/{index,users,leetcode,rooms}.js` | Only login/register/reset are rate-limited. Attackers can flood `GET /api/dashboard/:username`, `GET /api/leetcode/preview`, `POST /api/users`, `POST /api/users/:id/sync`, and `POST /api/rooms/:id/sync` to amplify up to ~26x outbound requests per call and get the Render IP blocked by LeetCode. Add per-IP and per-user rate limits + per-user sync cooldowns (e.g., 1–5 min). |
| **High** | **Room leaderboard spoofing** | `backend/src/services/leetcodeConnection.js:36,79-95`, `backend/src/services/competitionService.js` | Multiple accounts can attach the same unverified handle, and switching handles mid-competition pulls in the new handle's solves without ownership proof. Enforce bio-token verification for competitive scoring and re-check uniqueness on `verify`. |
| **Medium** | **Unrestricted `avatarUrl` URI scheme** | `backend/src/controllers/accountController.js:10` | `z.string().url()` accepts `javascript:`, `data:`, `file:`, etc. Restrict to `http:`/`https:` via `.refine(...)`. |
| **Medium** | **CSRF surface with `SameSite=none; Secure` cookies** | `backend/src/app.js`, `backend/src/middleware/auth.js:16-25` | Cross-site cookie deployment lacks explicit `Origin`/`Referer` validation on state-changing routes or CSRF tokens. Validate `Origin` matches `corsOrigins` for cookie-authenticated mutations (note `cors()` alone doesn't stop simple cross-site POSTs). |
| **Medium** | **Missing HTTP security headers** | `backend/src/app.js` | No `helmet` middleware (`X-Content-Type-Options`, `Strict-Transport-Security`, frame/CSP protections). Add `helmet`. |
| **Medium** | **Raw 500 error leakage** | `backend/src/middleware/errorHandler.js:25-27` | Returns raw `err.message` to clients on unhandled errors, potentially exposing internal DB/network details. Return a generic `"Internal server error"` in production and log details server-side. |
| **Low** | **CORS rejection returns HTTP 500** | `backend/src/app.js:26` | `callback(new Error(...))` falls through to the 500 handler and pollutes error logs. Return `callback(null, false)` or attach status `403`. |
| **Low** | **Unbounded search query & no `ObjectId` guard in socket handler** | `backend/src/controllers/developersController.js:6-17`, `backend/src/sockets/index.js:61` | Cap `q` length (e.g., max 64 chars) and guard `room:join` with `mongoose.Types.ObjectId.isValid(roomId)`. |
| **Low** | **Username enumeration / timing** | `backend/src/controllers/roomsController.js:186`, `backend/src/controllers/authController.js:84` | Standard minor polish; `forgotPassword` properly returns a generic message (good). |

---

## 6. What Needs to Be Optimized

### A. LeetCode GraphQL & External I/O (Highest Impact)
1. **Eliminate uncached `QUESTION_DIFFICULTY_QUERY` fan-out (`backend/src/services/recent.js:23-32`)**:
   - Currently sends **up to 20 parallel uncached requests per user** on every `syncUser`, `getDashboard`, and `assembleDashboard` call—even for identical problems across all users.
   - **Fix**: Store a global `ProblemMeta` collection (`titleSlug` → `difficulty`, `updatedAt`) + in-memory `Map` cache. Problem difficulties almost never change; hit rate should exceed **95%+**, eliminating most outbound LeetCode traffic immediately.
2. **Stop calling LeetCode live on `GET /api/users/:id/dashboard` (`backend/src/services/userDashboard.js:56`)**:
   - Every dashboard load synchronously calls `fetchRecent(u.username, 15, true)` (up to 16 live external calls!), making page loads slow and risking Axios's `20s` timeout (`frontend/src/lib/http.ts:13`).
   - **Fix**: Read recent accepted submissions straight from MongoDB (`LeetCodeSubmission.find({ leetcodeUserId: u._id }).sort({ submittedAt: -1 }).limit(15)`), refreshing only via sync (or stale-while-revalidate).
3. **Add HTTP timeout and status handling (`backend/src/services/graphql/client.js:18-43`)**:
   - `undici.request` has **no `headersTimeout`/`bodyTimeout`/`AbortSignal`**. One hung connection stalls a `SYNC_CONCURRENCY=2` slot indefinitely.
   - Handle non-2xx responses (403 Cloudflare HTML blocks, 404, 400) before calling `res.body.json()`, and pass `operationName`.
4. **Combine GraphQL queries**:
   - `sync.js` fires **6 separate requests** (`profile`, `stats`, `calendar`, `badges`, `contest`, `recent`) per user. LeetCode accepts combining `matchedUser` subfields into 1–2 queries, cutting round-trips and 429 risk by **3×–5×**.
5. **Improve `TtlCache` (`backend/src/utils/cache.js`, `backend/src/services/dashboard.js`)**:
   - Currently an unbounded `Map` with case-sensitive keys and no in-flight deduplication (cache stampede).
   - **Fix**: Add max-entry LRU bound, lowercase keys, and singleflight promise coalescing for concurrent requests to the same key.

### B. MongoDB Queries, Indexing & Data Model
1. **Kill `3 × members.length` N+1 queries on room leaderboards (`backend/src/services/roomService.js:260-273`, `backend/src/services/competitionService.js:151`)**:
   - Loading a 30-member room executes **90 separate `LeetCodeSubmission.find()` calls** plus pulls every historical submission into Node memory for `overall`.
   - **Fix**: Use one batched MongoDB aggregation (`$match` on `leetcodeUserId: { $in: lcIds }`, `status: "Accepted"`, earliest period start; `$group` deduplicating `(leetcodeUserId, titleSlug)` and counting Easy/Medium/Hard + `max(submittedAt)`), or fetch batched submissions once and compute daily/weekly/overall in a single pass.
   - Also skip computing `daily` for `weekly`-only rooms and `weekly` for `daily`-only rooms.
2. **Add pagination & DB-level limits**:
   - `GET /api/users` (`backend/src/services/userDirectory.js:76-107`) loads **every** `LeetCodeUser` and `UserStatistics` document into Node RAM and sorts in JavaScript.
   - `listRoomsForUser` hard-caps `discover` at `limit(30)` with no pagination or search (`backend/src/services/roomService.js:99`).
   - `developersController.list` hard-caps at `limit(50)` with no cursor/page support.
   - **Fix**: Add `page`/`limit` (or cursor) pagination, move sorting to MongoDB aggregation, and add text/prefix indexes for search.
3. **Remove `legacyId` migration debris**:
   - 7 models (`PlatformUser`, `LeetCodeUser`, `LeetCodeConnection`, `UserStatistics`, `UserActivity`, `UserBadge`, `SyncLog`) carry unused `legacyId` fields and 7 sparse indexes left over from migration.
4. **Optimize `finalizeExpiredCompetitions` (`backend/src/services/competitionService.js:213-305`)**:
   - Currently loads **all** rooms and members sequentially every 15 minutes even when no competition expired.
   - **Fix**: Query `Competition.find({ status: "active", endsAt: { $lte: now } })` first, only hydrate rooms that actually have expired competitions (or rooms missing an active window), and guard with a distributed lock (e.g., MongoDB lock doc with TTL) before scaling horizontally.
   - Wrap result insert + win increment cleanly so `dailyWins`/`weeklyWins` only `$inc` when `result` was newly inserted (`includeResultMetadata: true` → check `lastErrorObject?.updatedExisting === false`, or use a MongoDB transaction).
5. **Prevent `SyncLog` unbounded growth**:
   - Add a TTL index on `SyncLog.createdAt` (e.g., 30 days) so logs don't bloat MongoDB Atlas free/shared tier storage.
6. **Smart scheduling instead of flat hourly sync (`backend/src/jobs/scheduler.js`)**:
   - Currently syncs every `LeetCodeUser` every hour equally, and `SYNC_INTERVAL_MINUTES` in `env.js:24` is completely unused.
   - **Fix**: Prioritize active room members and recently active users (e.g., every 15–30 min during active competitions) and back off stale/inactive/erroring handles (e.g., 6–24h).

### C. Server Reliability
- **Graceful shutdown (`backend/src/server.js:20-27`)**: Close Socket.IO (`io.close()`), add a hard-exit fallback timeout (e.g., 10s) so hanging keep-alive sockets don't delay Render deploys.
- **Avoid extra query on `login`**: `authController.js:84-86` loads full doc then calls `save()` only to update `lastSeenAt` (fine, though `updateOne` avoids unintended validation/version churn).
- **Avoid `Promise.allSettled` flooding limiter queue in `scheduler.js:22`**: Queue only due users in chunks so shutdown or overlapping cron ticks don't stack duplicate work (guard `let running = false` to prevent overlapping ticks!).

### D. Frontend Performance & DX
1. **Route code-splitting (`frontend/src/App.tsx:11-25`)**: All 15 pages load eagerly in the main bundle. Wrap heavy pages (`RoomDetailPage`, `DashboardPage`, `UsersPage`, `SettingsPage`, etc.) with `React.lazy` + `Suspense`.
2. **Debounce & cancel directory search (`frontend/src/pages/UsersPage.tsx:22-34`)**: Fires an API call on **every keystroke** with no debounce or `AbortController`, causing wasted queries and out-of-order response races.
3. **Replace browser fan-out `syncAll()` (`frontend/src/pages/UsersPage.tsx:50-62`)**: Currently fires `N` parallel `POST /api/users/:id/sync` requests from the browser (hits browser 6-connection limit and risks Axios 20s timeouts). Add a single `POST /api/users/sync-all` (authenticated & rate-limited, returns job summary or queued status).
4. **Conditional Socket.IO connection (`frontend/src/lib/socketContext.tsx:17-38`)**: Currently opens a WebSocket even for logged-out guests on `/` and `/users`. Only connect when `user` is signed in, check `room:join` ack `{ ok, error }`, and re-emit `room:join` on Socket.IO `connect` reconnect events inside `RoomDetailPage.tsx`.
5. **Image resilience & lazy loading**: Add `loading="lazy"` and `onError` initial-letter fallbacks on `<img>` tags in `BadgesCard.tsx`, `ProfileCard.tsx`, `UserCard.tsx`, and `NavBar.tsx` (handles broken avatar URLs / LeetCode CDN blocks).
6. **Touch-friendly Heatmap tooltips (`frontend/src/components/Heatmap.tsx`)**: Native `title` tooltips don't work nicely on mobile touchscreens; add a lightweight hover/tap popover.
7. **Bundle & font trim / config cleanup**: Enable `noUnusedLocals` & `noUnusedParameters` in `frontend/tsconfig.json`, clean up unused `api.ts` helpers, leftover `"use client"`, `EASE_OBSIDIAN` naming, and `Toast.tsx` `ease` on spring.

---

## 7. Prioritized Roadmap

### P0 — Fix Immediately (Before Real Public Users)
1. Protect unauthenticated mutating/destructive routes (`POST/DELETE /api/users`, `POST /api/users/:id/sync`, `POST /api/cache/clear`) and add rate limits + cooldowns on all LeetCode-hitting endpoints.
2. Fail fast on missing `JWT_SECRET` (and `MONGODB_URI`, `CORS_ORIGIN`, `FRONTEND_URL`) in production.
3. Fix `acceptedSubmissions: stats.submissions.all` bug (`sync.js:130`).
4. Fix the misleading `"Verified"` pill in `RoomDetailPage.tsx:544` so it reflects sync freshness (`"Synced"` / `"Stale"`) separately from identity verification (`"Verified LC"`).
5. Fix non-atomic `dailyWins`/`weeklyWins` `$inc` and late-joiner filtering in `finalizeExpiredCompetitions`.
6. Fix `avatarUrl` scheme validation, `helmet`, `Origin` check for cookie mutations, and generic 500 messages in prod.

### P1 — Core Product Completeness & Trust
1. Add real email transport for `forgot-password` (and optional email verification).
2. Restore LeetCode ownership verification UI in `OnboardingConnectPage` / `SettingsPage` and enforce it for ranked rooms (with uniqueness re-check on verify).
3. Case-insensitive unique usernames (store lowercase or normalized `usernameLower` index) across auth, invites, and `/u/:username`.
4. Implement real `XP`/`Level`/`Streak`/`Match history` computation **or** hide placeholder zeros on `DashboardPage` / `DeveloperProfilePage` / `SettingsPage` (`friendsOpen`).
5. Complete Room controls: enforce `allowLateJoin`, add `"Join room"` button on public `/rooms/:id`, respect `room.competitionType` in tabs/queries, enforce `admin` role hierarchy, validate IANA `timezone` and `maxMembers >= currentCount`, expose `transferOwnership`, `inviteCode` rotation, invite revocation, and full settings edit.
6. Fix directory deletion cascade (`LeetCodeSubmission`, `SyncLog`, `LeetCodeConnection.leetcodeUserId`).
7. Fix remaining dark-theme contrast bugs (`JoinRoomPage`, `ResetPasswordPage`, `RoomDetailPage`, `OnboardingConnectPage`, `ErrorBoundary`, `UserDashboardPage`, `DeveloperProfilePage`) and update `favicon.svg` to match the purple logo.

### P2 — Performance & Scalability
1. Add global `ProblemMeta` difficulty cache + remove live `fetchRecent` from `userDashboard.js` + add timeouts/status checks to `graphql/client.js` + combine GraphQL queries.
2. Replace `3 × members.length` leaderboard N+1 queries with batched MongoDB aggregation.
3. Optimize `finalizeExpiredCompetitions` (query expired first, overlapping-run guard, distributed lock, emit `room:updated`).
4. Add pagination to `/api/users`, `/api/developers`, `/api/rooms` discover; add TTL index on `SyncLog`; drop unused `legacyId` fields/indexes; bound `TtlCache` with singleflight dedup.
5. Frontend: debounce + `AbortController` search, bulk sync endpoint, `React.lazy` splitting, conditional Socket.IO + reconnect re-join, `<img>` fallbacks.

### P3 — Quality, Growth & Differentiation
1. Add test suite (Vitest/Jest + `mongodb-memory-server`), ESLint + Prettier, GitHub Actions CI, structured logging (`pino`), and error monitoring (Sentry).
2. Add DST-safe timezone window calculation (`Intl` iterative convergence or `luxon`/`date-fns-tz`).
3. Add global `room:invited` notifications + NavBar badge, live competition countdowns, expandable competition history modals, and touch-friendly heatmap tooltips.
4. Growth features: Discord/Telegram/email competition digests, problem-of-the-day rooms, tag/topic analytics (DP, Graphs, Trees), and clarity between `/users` watchlist vs `/developers` community.
5. Update `README.md` API list and auth/email notes to match reality.

---

## 8. File-Level Quick Reference

| File | Status | Primary Action Needed |
|---|---|---|
| `backend/src/config/env.js` | ⚠️ Risk | Fail fast in prod for missing secrets; remove unused `SYNC_INTERVAL_MINUTES` |
| `backend/src/app.js` | ⚠️ Risk | Add `helmet`, Origin/CSRF check, global rate limit, return 403 (not 500) on CORS block |
| `backend/src/server.js` | 🟡 Minor | Close Socket.IO & add shutdown timeout |
| `backend/src/middleware/errorHandler.js` | 🟡 Risk | Mask internal 500 `err.message` in production |
| `backend/src/routes/index.js` | 🔴 Risk | Protect `POST /api/cache/clear`; rate-limit `GET /api/dashboard/:username?` |
| `backend/src/routes/users.js` | 🔴 Risk | Add `requireAuth`, ownership/admin checks, rate limits, bulk sync |
| `backend/src/controllers/authController.js` | 🟡 Incomplete | Add email delivery for password reset; case-insensitive usernames |
| `backend/src/controllers/accountController.js` | 🟡 Risk | Restrict `avatarUrl` to `http:`/`https:` |
| `backend/src/controllers/usersController.js` | 🟡 Bug | Cascade delete `LeetCodeSubmission`, `SyncLog`, and unlink `LeetCodeConnection` |
| `backend/src/controllers/roomsController.js` | 🟡 Bug | Enforce role hierarchy, `maxMembers >= count`, IANA `timezone`, atomic join, case-insensitive invites |
| `backend/src/services/graphql/client.js` | 🟠 Perf/Rel | Add timeout/`AbortSignal`, handle non-2xx HTML responses, pass `operationName` |
| `backend/src/services/recent.js` | 🔴 Perf | Add shared persistent difficulty cache (`ProblemMeta`) |
| `backend/src/services/sync.js` | 🔴 Bug/Perf | Fix `acceptedSubmissions`, batch GraphQL queries, populate gap detection & missing fields |
| `backend/src/services/userDashboard.js` | 🔴 Perf | Read `recent` from MongoDB instead of live GraphQL; return stored streak/profile/contest fields |
| `backend/src/services/leetcodeConnection.js` | 🔴 Integrity | Prevent unverified squatting; re-check uniqueness on `verify` |
| `backend/src/services/competitionService.js` | 🔴 Bug/Perf | Batch aggregation (kill N+1), fix win `$inc` idempotency, filter late joiners, DST-safe windows, rename/separate `dataComplete` |
| `backend/src/services/roomService.js` | 🟠 Perf/Gap | Enforce `allowLateJoin`, paginate `discover`, skip unused leaderboard types |
| `backend/src/services/developerProfile.js` | 🟡 Stub | Implement real match/achievement/XP stats or remove stub fields |
| `backend/src/jobs/scheduler.js` | 🟠 Scale | Prevent overlapping ticks, add distributed lock, priority-based sync, emit finalization events |
| `backend/src/sockets/index.js` | 🟡 Minor | Validate `ObjectId` in `room:join`; consider rejecting unauthenticated handshakes |
| `backend/src/utils/cache.js` | 🟡 Perf | Bound map size (LRU), lowercase keys, singleflight dedup |
| `backend/src/models/*` | 🟡 Cleanup | Drop 7 `legacyId` fields/indexes; add `SyncLog` TTL index; add `ProblemMeta` |
| `frontend/src/App.tsx` | 🟡 Perf | Add `React.lazy` + `Suspense` route splitting |
| `frontend/src/lib/socketContext.tsx` | 🟡 Perf/UX | Connect only when authenticated; global `room:invited` handler |
| `frontend/src/lib/authContext.tsx` | 🟢 Cleanup | Remove leftover `"use client";` |
| `frontend/src/lib/api.ts` | 🟢 Cleanup | Remove or wire unused `fetchDashboard` / `clearCache` |
| `frontend/src/pages/OnboardingConnectPage.tsx` | 🟡 Gap/UI | Restore bio-token verification step; fix `text-black` contrast |
| `frontend/src/pages/DashboardPage.tsx` | 🟡 UX | Wire real XP/Level/Streak or stop showing `Bronze · 0 XP · 0d` |
| `frontend/src/pages/DeveloperProfilePage.tsx` | 🟡 UX | Wire real stats/matches or hide zeros; fix `text-red-400` |
| `frontend/src/pages/UsersPage.tsx` | 🟠 Perf | Debounce + `AbortController` search; use bulk sync endpoint |
| `frontend/src/pages/UserDashboardPage.tsx` | 🟡 UX | Add `try/catch` + toast feedback; fix `text-red-400` |
| `frontend/src/pages/RoomDetailPage.tsx` | 🔴 UX/Gap | Fix `"Verified"` label; hide unused tabs; show Join CTA for non-members; add missing admin/settings/countdown/results UI; re-join socket on reconnect; fix dark-mode colors |
| `frontend/src/pages/JoinRoomPage.tsx` | 🟡 UI | Fix `text-amber-300` / `text-red-400` low contrast on bright background |
| `frontend/src/pages/ResetPasswordPage.tsx` | 🟡 UI | Fix `text-red-300` low contrast |
| `frontend/src/pages/SettingsPage.tsx` | 🟡 UX | Wire or remove `friendsOpen`; add confirm + `try/catch` on disconnect |
| `frontend/src/components/ConfirmDialog.tsx` | 🟢 Bug | Prevent backdrop close while `busy === true`; add `aria-modal` & focus trap |
| `frontend/src/components/ErrorBoundary.tsx` | 🟢 UI | Fix `text-red-400`; add "Go home" button & error logging hook |
| `frontend/src/components/CreateRoomModal.tsx` | 🟢 Cleanup | Remove unused `EASE_OBSIDIAN` import |
| `frontend/src/components/Toast.tsx` | 🟢 Cleanup | Remove unused `ease` on spring transition |
| `frontend/src/components/Heatmap.tsx` | 🟢 UX | Add touch-friendly tap/hover tooltip |
| `frontend/src/components/{BadgesCard,ProfileCard,UserCard,NavBar}.tsx` | 🟢 UX | Add `loading="lazy"` and `onError` image fallback |
| `frontend/public/favicon.svg` | 🟢 UI | Replace leftover green gradient with purple `Logo.tsx` gradient |
| `frontend/tsconfig.json` | 🟢 DX | Enable `noUnusedLocals` & `noUnusedParameters` |

---

## 9. Verification — What's True vs Not

Re-checked against live `main` (`42bcbd3`). Audit was written on `7358202`; only diff since is this audit file itself. Below = each major claim's status.

### 9.1 Confirmed TRUE (verified in current code)

**Security**
- `POST/GET /api/users`, `POST /api/users/:id/sync`, `DELETE /api/users/:id` have **no** `requireAuth` — `backend/src/routes/users.js` is bare.
- `POST /api/cache/clear` unauthenticated — `backend/src/routes/index.js:8`.
- `JWT_SECRET` falls back to `"dev-jwt-secret-change-in-production"` with no prod guard — `backend/src/config/env.js:28`.
- No `helmet`, no Origin/CSRF check, CORS rejection throws → 500 — `backend/src/app.js:27`.
- Rate limits only on `/auth/*`; rest of API unthrottled.

**Competition integrity / bugs**
- `acceptedSubmissions: stats.submissions.all` — stores total, not AC — `backend/src/services/sync.js:130`. **Confirmed bug.**
- `submissionDataStatus = "verified"` set when latest submissions sync succeeded, unrelated to identity — `sync.js:204`. Surfaced as "Verified" pill — **misleading, confirmed.**
- Non-atomic win `$inc` — `competitionService.js:294-297` runs `RoomMember.updateOne $inc` after `findOneAndUpdate` upsert without checking whether the result doc was newly inserted. Re-runs double-count. **Confirmed.**
- `fetchRecent(u.username, 15, true)` live on every `GET /api/users/:id/dashboard` — `userDashboard.js:56`. **Confirmed.**
- Late-joiner filter missing in `finalizeExpiredCompetitions` (no `joinedAt < endsAt` check). **Confirmed.**

**UI / theme leftovers**
- `text-amber-300` at `JoinRoomPage.tsx:118`, `text-red-300` at `ResetPasswordPage.tsx:39`, `text-red-400` at `ErrorBoundary.tsx:21` + `JoinRoomPage.tsx:44`, `text-black` at `OnboardingConnectPage.tsx:140,162`. **All present.**
- `favicon.svg` is still the emerald gradient (`#34d399 → #059669`). **Confirmed.**

**Config / structure**
- 15 `<Route>` entries in `App.tsx`. **Correct.**
- Auth rate limits are `10/min login`, `10/hour register`, `10/15min reset` — matches audit, contradicts older commit message. **Confirmed.**
- `SYNC_INTERVAL_MINUTES` env read in `env.js:24` but never consumed. **Confirmed unused.**

Spot-checks agree with audit on: unauthenticated directory routes, missing bio-token UI, N+1 leaderboard pattern, stub developer profile fields, missing email transport (controller only logs + returns `devResetUrl`), `legacyId` fields scattered across 7 models.

### 9.2 Minor Nits in the Audit (still essentially correct)

- "**20–26 uncached LeetCode HTTP requests**" — on a worst-case sync with all 20 submissions new; cached-difficulty case is fewer. Bound is right; typical is lower.
- "**3 × members.length** sequential/parallel `.find`" — technically some of them run via `Promise.all` in parallel, but round-trip count is accurate.
- README drift line about `8/min` and `5/hour` cites commit `ad487da`, not in the current `git log --oneline -5`; may be further back in history but still accurate description of the drift.

### 9.3 Could Not Independently Verify (needs runtime)

- DST off-by-one-hour in `localMidnightUtc` — logic is suspicious as audit describes (single-shot offset vs iterative convergence) but requires a DST test case to prove. Treat as plausible, not confirmed.
- `undici` hang behaviour under 429/Cloudflare — the missing timeout is visible in `graphql/client.js`; actual hang observed only in prod.
- LeetCode 20-submission cap breaking fair play — true as a product constraint from the API, not something the repo itself violates.

### 9.4 Nothing in the Audit Was Found to Be False

Every spot-checked claim matched current source. Treat the audit as accurate baseline.

---

## 10. Implementation Roadmap (Execution Plan)

Ordered for shippability. Each item: scope → files → acceptance. Skip to the phase that matches your appetite.

### Phase 0 — Stop the Bleeding (1–2 days)
Goal: make the app not-dangerous to leave on the internet.

1. **Lock down mutating routes.** Add `requireAuth` to all of `POST/DELETE /api/users*`, `POST /api/users/:id/sync`, `POST /api/cache/clear`. For `DELETE`, also require the caller to own the linked `LeetCodeConnection` (or be an admin flag you add on `PlatformUser`).
   - Files: `backend/src/routes/users.js`, `backend/src/routes/index.js`, `backend/src/controllers/usersController.js`.
   - Done when: unauthenticated `curl` to any of these returns `401`.
2. **Fail fast on missing secrets in prod.** In `env.js`, if `NODE_ENV === "production"` and any of `JWT_SECRET`, `MONGODB_URI`, `CORS_ORIGIN`, `FRONTEND_URL` is missing → `throw`.
3. **Fix the `acceptedSubmissions` bug.** Either extend `stats.js` to return `acSubs` and store it, or at minimum rename the field so UI/DB don't lie. One-line change in `sync.js:130`.
4. **Rename the misleading "Verified" pill.** In `RoomDetailPage.tsx:544` show `"Synced"` / `"Stale"` based on `submissionDataStatus`. Reserve "Verified" copy for `LeetCodeConnection.verified === true`.
5. **Idempotent win increment.** Switch `CompetitionResult.findOneAndUpdate` to `{ upsert: true, includeResultMetadata: true }`; only `$inc` `dailyWins/weeklyWins` when `res.lastErrorObject.updatedExisting === false`. Also filter `members` to those with `joinedAt <= comp.endsAt` before scoring.
6. **Hardening quick wins.** Add `helmet`, restrict `avatarUrl` to `http(s):`, mask 500 `err.message` in prod, return `callback(null, false)` on CORS reject.

**Exit criteria:** `curl` abuse can't nuke the directory, prod can't boot with a dev secret, leaderboards don't double-count on cron retry, and the "Verified" lie is gone.

### Phase 1 — Trust & Product Completeness (3–5 days)

1. **Email transport.** Pick one (Resend is lowest-friction). Add `MAIL_FROM`, `RESEND_API_KEY` to `env.js` + `render.yaml`. Wire into `authController.forgotPassword`. Keep `devResetUrl` behind `!isProd`.
2. **Bio-token ownership flow, restored.** Re-add the step to `OnboardingConnectPage` + `SettingsPage` using the existing `issueToken` / `verify` endpoints. Reject a second account trying to `connect` an already-`verified` handle. Ranked rooms may read `LeetCodeConnection.verified` to decide scoring eligibility.
3. **Case-insensitive usernames.** Add `usernameLower` indexed field on `PlatformUser`; write both; query by lower; migrate existing docs in a one-shot script.
4. **Decide the gamification story.** Either (a) implement `XP`/`Level`/`Streak` compute jobs off `UserActivity` + `CompetitionResult`, or (b) delete those fields from `DashboardPage`, `DeveloperProfilePage`, `SettingsPage` and the related `PlatformUser` columns. **Default recommendation: hide now, implement later** — don't ship fake numbers.
5. **Room completeness.**
   - Enforce `allowLateJoin` in `joinRoomDoc` + `respondInvitation`.
   - Add "Join room" CTA on `/rooms/:id` for non-members of public rooms; hide "Sync members" unless role ≥ member.
   - Respect `room.competitionType` — don't render Daily tab in a weekly-only room.
   - Admin hierarchy: block admin-on-admin removal unless caller is owner.
   - Validate `timezone` against `Intl.supportedValuesOf("timeZone")`; reject `maxMembers < currentMemberCount`.
   - Expose `transferOwnership`, invite revoke, `inviteCode` rotation in Settings tab.
6. **Cascade-delete orphans.** In `usersController.remove`, also `deleteMany` on `LeetCodeSubmission`, `SyncLog`, and `$unset` `LeetCodeConnection.leetcodeUserId`.
7. **Theme cleanup pass.** Grep for `text-amber-300`, `text-red-300`, `text-red-400`, `text-black on bg-accent`; replace with high-contrast tokens from your bright theme. Swap `favicon.svg` for the purple `Logo.tsx` gradient.

### Phase 2 — Performance (2–4 days)

1. **`ProblemMeta` cache.** New collection `{ titleSlug, difficulty, updatedAt }`. In `recent.js`, bulk-read existing, fetch only misses, bulk-upsert. Wrap in an in-memory LRU for hot path. Expect ≥95% hit rate after week 1.
2. **Kill live GraphQL on dashboard reads.** In `userDashboard.js`, replace `fetchRecent(...)` with `LeetCodeSubmission.find(...).sort({ submittedAt: -1 }).limit(15)`.
3. **Undici hardening.** Add `headersTimeout: 10_000`, `bodyTimeout: 15_000`, `AbortSignal.timeout(20_000)`; check `statusCode` and sniff `content-type` before `res.body.json()` (Cloudflare returns HTML).
4. **Leaderboard aggregation.** Replace `3 × members.length` `.find()` with a single `$match` + `$group` on `LeetCodeSubmission`, deduping `(leetcodeUserId, titleSlug)`, counting by difficulty, taking `$max(submittedAt)`. Skip the periods the room doesn't use.
5. **Pagination.** Add `?page`/`?limit` (cap 50) to `GET /api/users`, `GET /api/developers`, rooms `discover`. Push sort into MongoDB.
6. **Scheduler discipline.** Guard `runSyncTick` with `let running = false`; split users into priority tiers (active-room members hourly, stale users every 6–24h). Drop `SYNC_INTERVAL_MINUTES` or wire it.
7. **TTL + bounds.** TTL index on `SyncLog.createdAt` (30d). `TtlCache` → LRU with singleflight.
8. **Frontend splits.** `React.lazy` the heavy pages. Debounce `UsersPage` search + `AbortController`. Replace browser `syncAll` with `POST /api/users/sync-all`. Gate Socket.IO on `user` present; handle `connect` reconnect to re-emit `room:join`.

### Phase 3 — Quality, Growth, Differentiation (ongoing)

1. **Tests.** Vitest + `mongodb-memory-server`. Priority: `competitionService` (tie-breakers, DST, idempotency), auth tokenVersion, room permissions.
2. **CI.** `.github/workflows/ci.yml` running `node --check`, `tsc --noEmit`, `vite build`, tests, on PR.
3. **DX.** ESLint + Prettier, `noUnusedLocals/Parameters`, `.nvmrc`, `pnpm run dev` quickstart.
4. **Observability.** `pino` request logger, Sentry (backend + frontend), `/api/health` extended to include last sync timestamps.
5. **DST-safe windows.** Replace single-shot offset in `localMidnightUtc` with `Intl.DateTimeFormat` iterative convergence or swap in `luxon`.
6. **Retention.** Daily/weekly digests to email/Discord webhook; `room:invited` badge in NavBar; live countdown in `RoomDetailPage`; emit `room:updated` on cron finalize.
7. **Clarify the two directories.** Either merge `/api/users` (handle watchlist) and `/api/developers` (SastraCode community) into one surface, or clearly separate the nav entry. Document the pick.
8. **README + docs refresh.** Sync endpoint list, rate-limit numbers, email section.

### Suggested timeline
- Week 1: Phase 0 + start Phase 1 (email, bio-token).
- Week 2: Finish Phase 1 (rooms, cascade, theme).
- Week 3: Phase 2 (perf).
- Week 4+: Phase 3 rolling.

### Definition of "Prod-Ready"
- No unauthenticated mutations.
- No hardcoded prod secrets.
- No fake gamification numbers in UI.
- Leaderboards survive cron retries.
- `GET /api/users/:id/dashboard` responds in <300ms p50 with no outbound LeetCode call.
- Password reset actually emails.
- CI green on every PR.
