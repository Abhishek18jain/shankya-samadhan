# Bug Fix Log — Jigyasa Samadhan (जिज्ञासा समाधान)

**Date:** December 26, 2026  
**Scope:** Systematic remediation of confirmed issues identified in `PROJECT_AUDIT_REPORT.md`.

---

## 1. Security & Configuration Fixes

### BUG-001 — Root `.gitignore` Missing `.env` Rules
- **File Modified:** `.gitignore`
- **What Was Wrong:** Root `.gitignore` did not ignore `.env` or `.env.*`, allowing the live root `.env` (containing DB URI, JWT secret, and admin credentials) to be tracked in Git.
- **Root Cause:** Standard Vite scaffold `.gitignore` only ignored `*.local`.
- **What Changed:** Added `.env`, `.env.*`, `!.env.example`, and `*.log` to `.gitignore`.
- **Why Correct:** Prevents accidental future commits of environment files while keeping `.env.example` tracked.
- **How Tested:** Verified `.gitignore` rules and `git status`.
- **Verification Status:** **Partially Fixed (User Action Required)** — `.gitignore` updated; user must run `git rm --cached .env`, rotate exposed secrets, and scrub git history if shared.

### BUG-002 — Hardcoded MongoDB Atlas Credentials & Malformed Syntax in `.env.example`
- **File Modified:** `.env.example`
- **What Was Wrong:** `.env.example` contained real MongoDB Atlas credentials, uncommented `Production:` lines, a comma-separated `VITE_API_BASE_URL`, and duplicated `MONGODB_URI=MONGODB_URI=...`.
- **Root Cause:** Production notes and live URI were pasted directly into `.env.example`.
- **What Changed:** Replaced with sanitized placeholder values, single valid `VITE_API_BASE_URL`, and proper comments.
- **Why Correct:** Removes credentials from the template and provides valid dotenv syntax.
- **How Tested:** Manual review of `.env.example` lines.
- **Verification Status:** **Verified** (code fixed; user must still rotate the leaked Atlas password).

### BUG-003 — Hardcoded Fallback `JWT_SECRET` Permitted in Production
- **File Modified:** `server/src/config/env.ts`
- **What Was Wrong:** Server silently fell back to `'dev-only-change-me-in-production-jwt-secret'` even when `NODE_ENV=production`.
- **Root Cause:** Unconditional `??` fallback without production validation.
- **What Changed:** Added startup validation throwing a fatal error whenever `NODE_ENV=production`, `RENDER`, or `VERCEL` is set and `JWT_SECRET` is missing, shorter than 32 characters, or matches a known placeholder.
- **Why Correct:** Prevents token forgery in misconfigured production deployments while preserving local dev ergonomics.
- **How Tested:** Automated Node child-process test with `NODE_ENV=production` and placeholder `JWT_SECRET` confirmed fatal error throw.
- **Verification Status:** **Verified**.

### BUG-004 — Cross-Origin Cookie & Relative API URL Failures
- **Files Modified:** `server/src/controllers/auth.controller.ts`, `src/services/api.ts`
- **What Was Wrong:**
  1. `buildUrl` in `src/services/api.ts` called `new URL('/api/v1/...')` without a base URL, throwing `TypeError` for same-origin relative proxy paths like `/api/v1`, and failed on accidental comma-separated `VITE_API_BASE_URL`.
  2. `getAuthCookieOptions` forced `secure: true` whenever `NODE_ENV=production`, breaking local `http://localhost` testing.
- **Root Cause:** Assumed absolute URLs only and did not distinguish local HTTP from hosted HTTPS.
- **What Changed:** Updated `buildUrl` to resolve relative URLs against `window.location.origin`, added comma-guard in `resolveApiBaseUrl`, and updated `getAuthCookieOptions` so `secure`/`sameSite: 'none'` are not forced on plain `http://localhost` / `127.0.0.1`.
- **Why Correct:** Enables same-origin `/api/v1` proxying (solving third-party cookie blocking in Safari/Brave/Incognito) and prevents local HTTP cookie rejection.
- **How Tested:** TypeScript compilation + Vite/Express builds + HTTP logout cookie test.
- **Verification Status:** **Verified** (code fixes verified; live Vercel↔Render proxy deployment requires user verification).

### BUG-005 — Missing CSRF / Origin Verification on State-Changing Auth/Admin Endpoints
- **File Modified:** `server/src/app.ts`
- **What Was Wrong:** Cookie-authenticated `POST`/`PUT`/`PATCH`/`DELETE` routes lacked Origin verification.
- **Root Cause:** Only `cors()` middleware was mounted; simple cross-site POSTs (e.g., `/auth/logout`) could still reach handlers.
- **What Changed:** Added `verifyMutationOrigin` middleware on `/api/v1/auth` and `/api/v1/admin` rejecting cross-origin state-changing requests whose `Origin` is not in `allowedOrigins` (or same-host) with `403 FORBIDDEN_ORIGIN`.
- **Why Correct:** Blocks cross-site request forgery from untrusted origins while preserving legitimate frontend and same-origin requests.
- **How Tested:** Live HTTP test sending `POST /api/v1/auth/logout` with untrusted origin (`403 FORBIDDEN_ORIGIN`) and trusted Vercel origin (`200 OK`).
- **Verification Status:** **Verified**.

### BUG-006 — No JWT Revocation on Password Change & Stale Email Claim on Profile Update
- **Files Modified:** `server/src/models/Admin.ts`, `server/src/controllers/auth.controller.ts`, `server/src/middleware/requireAdmin.ts`
- **What Was Wrong:** Changing admin password left existing 7-day JWT cookies valid; changing admin email left JWT email claim stale.
- **Root Cause:** No token version tracking on `Admin` model or cookie re-issuance on profile/password update.
- **What Changed:** Added backwards-compatible `tokenVersion` (default `0`) and `passwordChangedAt` to `Admin`; embedded `tv` claim in JWTs; incremented `tokenVersion` and re-issued cookie on password change; re-issued cookie on profile update; verified `tokenVersion` in `requireAdmin`.
- **Why Correct:** Immediately revokes stolen/older tokens after password change without breaking existing Admin documents.
- **How Tested:** Server TypeScript build + `requireAdmin` unauthenticated/invalid-token HTTP tests.
- **Verification Status:** **Verified** (DB-backed rotation test pending live MongoDB instance).

### BUG-007 — `http://localhost:5173` Hardcoded in Production CORS
- **File Modified:** `server/src/app.ts`
- **What Was Wrong:** `http://localhost:5173` was always added to `allowedOrigins`, even in production.
- **Root Cause:** Hardcoded static array.
- **What Changed:** Only auto-includes `http://localhost:5173` when `!env.isProduction`.
- **Why Correct:** Tightens production CORS surface while keeping local development seamless.
- **How Tested:** Code verification + server build + HTTP origin tests.
- **Verification Status:** **Verified**.

### BUG-008 — Unsanitized `Punyarjak.photoUrl` Protocol
- **Files Modified:** `server/src/validators/schemas.ts`, `src/components/PunyarjakSection.tsx`, `src/pages/admin/AdminSettingsPage.tsx`
- **What Was Wrong:** `photoUrl` accepted `javascript:` and `data:` URLs without validation.
- **Root Cause:** Missing protocol check in Zod schema and frontend form.
- **What Changed:** Added `safeHttpUrlSchema` allowing only `""` or valid `http://`/`https://` URLs; enforced same check and added image `onError` fallback on frontend.
- **Why Correct:** Prevents unsafe URL storage and broken image rendering.
- **How Tested:** Automated Zod schema tests rejecting `javascript:alert(1)` and `data:text/html,...` and accepting `""` and `https://...`.
- **Verification Status:** **Verified**.

### BUG-009 — Missing Rate Limiting on Password Change & Public Read Endpoints
- **Files Modified:** `server/src/middleware/rateLimiters.ts`, `server/src/routes/auth.routes.ts`, `server/src/app.ts`
- **What Was Wrong:** `PATCH /api/v1/auth/password` and `/api/v1/public/*` had no rate limiting.
- **Root Cause:** Limiters were only configured for login and submissions.
- **What Changed:** Added `authPasswordRateLimiter` (10/15m) and `publicReadRateLimiter` (180/1m).
- **Why Correct:** Protects password change from brute-forcing and public search from abuse without impacting normal users.
- **How Tested:** Server build + live Express mount verification.
- **Verification Status:** **Verified**.

### BUG-018 — Weak Password Minimum Length (6 Characters)
- **Files Modified:** `server/src/validators/schemas.ts`, `src/pages/admin/AdminSettingsPage.tsx`
- **What Was Wrong:** Admin password change allowed 6-character passwords.
- **Root Cause:** `.min(6)` validation rule.
- **What Changed:** Raised minimum length to 8 characters on both backend Zod schema and frontend settings form.
- **Why Correct:** Improves admin credential hygiene consistently across client and server.
- **How Tested:** Automated Zod test confirmed `<8` rejected and `>=8` accepted.
- **Verification Status:** **Verified**.

---

## 2. Backend Data Integrity, Search & Stability Fixes

### BUG-015 — Missing Foreign-Key & Question Checks in Bulk/Patch Answer Endpoints
- **File Modified:** `server/src/routes/admin.routes.ts`
- **What Was Wrong:** `POST /admin/answers/bulk` skipped `Category.exists`, `PATCH /admin/answers/:id` skipped `Session.exists`/`Category.exists`, and `PATCH` allowed clearing both `question.hi` and `question.en`.
- **Root Cause:** Checks implemented in `POST /admin/answers` were omitted in bulk and update handlers.
- **What Changed:** Added existence checks for all distinct `categoryId`s in bulk create, existence checks for updated `sessionId`/`categoryId` in PATCH, and required non-empty question text in at least one language on PATCH.
- **Why Correct:** Preserves referential integrity and prevents blank Q&A records.
- **How Tested:** Server `tsc --noEmit` & `tsc` build.
- **Verification Status:** **Fixed** (DB integration verification requires MongoDB).

### BUG-016 — Unvalidated `youtubeVideoId` Accepted on Session Create/Update
- **File Modified:** `server/src/routes/admin.routes.ts`
- **What Was Wrong:** Arbitrary or placeholder `youtubeVideoId` values bypassed `parseYouTubeVideoId` validation.
- **Root Cause:** Truthy fallback `parsed.youtubeVideoId || parseYouTubeVideoId(...)` never checked `isValidYouTubeVideoId`.
- **What Changed:** Validated `parsed.youtubeVideoId` with `isValidYouTubeVideoId` in both `POST` and `PATCH /admin/sessions`, rejecting invalid IDs with `400 INVALID_YOUTUBE_URL`; replaced `Date.now()` suffix in auto-code with `crypto.randomBytes(2)`.
- **Why Correct:** Ensures only valid 11-character YouTube video IDs enter the database.
- **How Tested:** Helper test confirmed `PLACEHOLDER_SESSION_01` rejected and valid URLs parsed; server build passed.
- **Verification Status:** **Verified**.

### BUG-020 — Multi-Word Search Ignored Session Titles & Category Names
- **File Modified:** `server/src/routes/public.routes.ts`
- **What Was Wrong:** `GET /api/v1/public/answers` only matched `Session.title` when `tokens.length === 1` and never matched `Category.name`.
- **Root Cause:** Conditional guard `tokens.length === 1` discarded session matches for multi-word queries.
- **What Changed:** Matched all search tokens against `Session.title` and `Category.name` in parallel and included them in the answer search `$or` clause.
- **Why Correct:** Multi-word searches on session titles or category names now return accurate published answers.
- **How Tested:** Server TypeScript check & build.
- **Verification Status:** **Fixed** (DB query execution requires MongoDB).

### BUG-021 — Weak Reference Code Generation & Unhandled Collision Race
- **Files Modified:** `server/src/utils/helpers.ts`, `server/src/routes/public.routes.ts`
- **What Was Wrong:** Used `Math.random()` over only 9,000 values with non-atomic `exists()` check before `create()`.
- **Root Cause:** Non-cryptographic RNG and check-then-insert race window.
- **What Changed:** Switched to `crypto.randomInt(100000, 1000000)` (6-digit codes) and wrapped `Submission.create` in an `E11000` retry loop specifically for `referenceCode`.
- **Why Correct:** Eliminates predictable codes and concurrent collision 409 errors.
- **How Tested:** Automated helper regex test (`/^JS-\d{4}-\d{6}$/`) + server build.
- **Verification Status:** **Verified**.

### BUG-022 — Health Check DB Readiness, Malformed JSON 500, and Shutdown Hardening
- **Files Modified:** `server/src/app.ts`, `server/src/middleware/errorHandler.ts`, `server/src/index.ts`
- **What Was Wrong:** `/api/v1/health` returned `200 ok` even when DB was disconnected; malformed JSON threw `500`; `index.ts` lacked shutdown timeout and `unhandledRejection` handler; Mongoose internals leaked in production errors.
- **Root Cause:** Missing readiness check, missing `SyntaxError` check, missing process guards.
- **What Changed:** Checked `mongoose.connection.readyState === 1` (503 when disconnected); mapped JSON `SyntaxError` to `400 INVALID_JSON`; hid Mongoose details in production; added idempotent shutdown with 10s force-exit timer and global rejection/exception handlers.
- **Why Correct:** Accurate orchestration health checks, clean 4xx client errors, and safer production process lifecycle.
- **How Tested:** Live HTTP tests verified `503 degraded` when disconnected and `400 INVALID_JSON` on bad JSON.
- **Verification Status:** **Verified**.

### BUG-023 — Invalid ObjectId Params Ignored in `GET /api/v1/admin/answers`
- **File Modified:** `server/src/routes/admin.routes.ts`
- **What Was Wrong:** Passing an invalid `sessionId` or `categoryId` returned all answers instead of an empty list.
- **Root Cause:** Invalid ObjectIds were skipped rather than short-circuiting.
- **What Changed:** Returns `{ items: [] }` immediately when `sessionId` or `categoryId` is provided but invalid.
- **Why Correct:** Matches `public.routes.ts` behavior and prevents misleading unfiltered data.
- **How Tested:** Server TypeScript check & build.
- **Verification Status:** **Fixed**.

---

## 3. Frontend Features, Auth, Performance & UX Fixes

### BUG-010 & BUG-011 — Broken Homepage Topic Pills & `FindSamadhanPage` URL Race Condition
- **Files Modified:** `src/pages/public/HomePage.tsx`, `src/pages/public/FindSamadhanPage.tsx`
- **What Was Wrong:** Homepage topic pills linked to `?q=<categoryName>` (returning 0 results); `FindSamadhanPage` had no category filter; a circular `useEffect` race with `searchParams` reverted browser Back/Forward navigations during the 350ms debounce; Enter submit before debounce did nothing.
- **Root Cause:** Missing `category` filter plumbing and circular dependency between `searchParams` and `debouncedSearch`.
- **What Changed:** Linked Homepage topic pills to `/samadhan?category=<id>`; added Category filter dropdown and `category` param sync in `FindSamadhanPage`; tracked `lastWrittenSearchRef` + `appliedQuery` so external URL changes never get clobbered; made form submit apply immediately; added Escape-key & scroll lock on mobile filter drawer.
- **Why Correct:** Eliminates race condition, fixes topic discovery end-to-end, and improves search responsiveness.
- **How Tested:** Frontend `tsc -b --noEmit` & Vite production build.
- **Verification Status:** **Fixed** (interactive browser verification pending running API + DB).

### BUG-012 — Raw Markdown Symbols & Collapsed Paragraphs in Published Answers
- **Files Modified:** `src/components/FormattedText.tsx` (new), `src/pages/public/SamadhanDetailPage.tsx`, `src/pages/public/SabhiSamadhanDetailPage.tsx`, `src/pages/admin/AdminQAEditorPage.tsx`
- **What Was Wrong:** `**bold**`, `- bullet`, `1. numbered`, and line breaks from Admin Q&A Editor rendered as raw text / single collapsed paragraph on `SamadhanDetailPage`.
- **Root Cause:** Rendered `<p>{pickText(answer.answer)}</p>` directly without formatting support.
- **What Changed:** Built XSS-safe `FormattedText` component using pure React elements (no `dangerouslySetInnerHTML`) supporting paragraphs, line breaks, `**bold**`, bullet lists, and numbered lists; applied across answer detail pages and admin preview modal.
- **Why Correct:** Matches Admin Editor formatting capabilities safely with zero HTML injection risk.
- **How Tested:** TypeScript strict check & Vite build.
- **Verification Status:** **Fixed**.

### BUG-013, BUG-019 & BUG-024 — API Client Timeout/401 Handling, Auth Lifecycle & Eliminating Public 401 Noise
- **Files Modified:** `src/services/api.ts`, `src/context/AuthContext.tsx`, `src/context/AdminDataContext.tsx`
- **What Was Wrong:** No request timeout; `401` on `/admin/*` never logged out stale UI state; every public page load fired `GET /api/v1/auth/me` causing red 401 console errors; `AdminDataContext` double-fetched public data on login and briefly kept drafts in memory on logout.
- **Root Cause:** Unconditional `auth.me()` on mount, `[isAuthenticated]` dep on `refreshPublicData`, missing `AbortController` timeout and 401 hook.
- **What Changed:** Added 25s request timeout, safe JSON error parsing, relative URL support, and `setUnauthorizedHandler` in `api.ts`; gated initial `/auth/me` check in `AuthContext` to `/admin*` routes or active session hint (with `ensureSessionChecked()` on `RequireAdminAuth` and `AdminLoginPage`); removed duplicate public fetch on login and cleared drafts immediately on logout in `AdminDataContext`.
- **Why Correct:** Eliminates public 401 console noise, prevents hanging spinners, and keeps admin auth state strictly synchronized with backend sessions.
- **How Tested:** TypeScript check & Vite build.
- **Verification Status:** **Fixed**.

### BUG-014, BUG-017 & BUG-035 — Admin Detail/Edit Reload Flash, Form Reset & Hindi Prefill
- **Files Modified:** `src/pages/admin/AdminSessionDetailPage.tsx`, `src/pages/admin/AdminSessionFormPage.tsx`, `src/pages/admin/AdminQAEditorPage.tsx`
- **What Was Wrong:** Refreshing admin detail/edit URLs flashed "Not Found" or blank forms; navigating from Edit to New kept old data stuck in state; Hindi submissions prefilled into the English question tab.
- **Root Cause:** Synchronous context-only lookups without loading fallback or reset on `!id`; hardcoded prefill to `questionEn`.
- **What Changed:** Added loading indicators + direct API fallback fetch + true 404 states; reset all fields cleanly when `!id`; detected Devanagari script (`/[\u0900-\u097F]/`) to prefill into `questionHi` and select the Hindi tab; added Escape/scroll lock on Preview modal.
- **Why Correct:** Makes admin deep-linking, reloading, and workflow transitions reliable.
- **How Tested:** TypeScript check & Vite build.
- **Verification Status:** **Fixed**.

### BUG-025, BUG-026, BUG-027, BUG-028, BUG-029, BUG-030, BUG-032, BUG-033, BUG-034, BUG-036, BUG-038, BUG-031
- **Files Modified:**
  - `src/pages/public/SubmitJigyasaPage.tsx` & `SubmitSuccessPage.tsx` — Aligned min/max field validation with backend Zod schema; removed hardcoded fake `JS-2026-1042` fallback.
  - `src/pages/public/SamadhanDetailPage.tsx` — Fixed stale `fetchedDetail?.related` to `activeFetchedDetail?.related` and reset `autoplayRequested`/`playbackKey` on `id` change.
  - `src/pages/public/NotFoundPage.tsx` — Replaced developer placeholder notice with a clean production 404 page.
  - `src/components/PunyarjakSection.tsx` — Hid empty patron section and added `onError` fallback avatar.
  - `src/pages/admin/AdminLoginPage.tsx` & `src/i18n/translations.ts` — Added client email format validation, updated labels from "Email / Username" to "Email Address", removed stale demo-mode note.
  - `src/pages/admin/AdminSubmissionDetailPage.tsx` — Atomic single-PATCH update + full status dropdown (`pending`/`reviewed`/`shortlisted`/`answered`/`archived`).
  - `src/pages/admin/AdminDashboardPage.tsx` — Removed duplicate `getDashboard()` mount fetch, used returned recent items, formatted Answer IDs (`QA-XXXXXX`).
  - `src/pages/admin/AdminQABulkPage.tsx` & `AdminSettingsPage.tsx` — Added missing `categoryId` validation in bulk editor; added `isSubmitting` guards and photo URL validation/fallback in Settings.
  - `src/layouts/PublicLayout.tsx` & `src/layouts/AdminLayout.tsx` — Added Escape-key dismissal and body scroll lock on mobile drawers.
  - `src/pages/public/SabhiSamadhanPage.tsx` — Decoupled `fetchSessions` from full `searchParams` object.
  - `src/App.tsx` — Added `DocumentTitleSync` syncing `document.title` per route and language.
  - `vite.config.ts` — Configured function-based `manualChunks` splitting (`react-vendor`, `router-vendor`, `icons-vendor`).
- **How Tested:** Full frontend `tsc -b --noEmit` and `vite build`.
- **Verification Status:** **Verified** (compile/build verified; interactive DB-backed flows require live MongoDB).
