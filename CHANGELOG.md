# Changelog — Jigyasa Samadhan (जिज्ञासा समाधान)

## [Audit Remediation] — 2026-12-26

### Security
- Added `.env` and `.env.*` (except `.env.example`) to root `.gitignore`.
- Sanitized `.env.example` by removing exposed MongoDB Atlas credentials and fixing malformed environment syntax.
- Enforced fail-fast startup validation in `server/src/config/env.ts` requiring a strong (>=32 char, non-placeholder) `JWT_SECRET` in production/hosted runtimes.
- Added CSRF / `Origin` verification middleware (`verifyMutationOrigin`) for state-changing requests under `/api/v1/auth` and `/api/v1/admin`.
- Added JWT revocation via `Admin.tokenVersion` and `passwordChangedAt` on password change, plus cookie re-issuance on password and email updates.
- Removed unconditional `http://localhost:5173` from production CORS origins in `server/src/app.ts`.
- Enforced `http://`/`https://` protocol validation on `Punyarjak.photoUrl` (backend Zod schema and frontend form).
- Added rate limiting to `PATCH /api/v1/auth/password` and `/api/v1/public/*` reads.
- Raised minimum admin password length from 6 to 8 characters on frontend and backend.
- Sanitized Mongoose error internals in production responses and mapped malformed JSON bodies to `400 INVALID_JSON`.

### Backend & Database
- Added foreign-key existence checks (`Session`, `Category`) to `POST /api/v1/admin/answers/bulk` and `PATCH /api/v1/admin/answers/:id`, and prevented clearing both Hindi and English question text on `PATCH`.
- Enforced strict 11-character `isValidYouTubeVideoId` validation on `POST` and `PATCH /api/v1/admin/sessions`.
- Improved `GET /api/v1/public/answers` search to match multi-word queries across `Session.title` and `Category.name`.
- Switched submission reference code generation to `crypto.randomInt` (6-digit suffix) with `E11000` collision retry handling.
- Enhanced `GET /api/v1/health` to verify MongoDB connection readiness (`503` when disconnected) and hardened process shutdown & rejection handling in `server/src/index.ts`.
- Returned empty results instead of ignoring invalid ObjectId filter params in `GET /api/v1/admin/answers`.
- Added compound index `{ categoryId: 1, status: 1, verifiedAt: -1 }` on `Answer` schema.
- Refined auth cookie flags so plain local HTTP requests are not forced to `Secure`/`SameSite=None`.

### Frontend & UX
- Fixed `src/services/api.ts` to support relative proxy base URLs (`/api/v1`), guard against comma-separated env values, add 25s request timeouts, safely parse non-JSON error responses, and trigger automatic session reset on `401` responses from `/admin/*`.
- Eliminated unnecessary `GET /api/v1/auth/me` 401 console errors on public visitor page loads and removed duplicate fetches on login/logout in `AuthContext` and `AdminDataContext`.
- Fixed broken Homepage Suggested Topic pills by wiring `/samadhan?category=<id>` and adding a Category filter to `FindSamadhanPage`.
- Fixed circular `useEffect` race condition in `FindSamadhanPage` that broke Browser Back/Forward navigation, and made form submission apply immediately.
- Added XSS-safe `FormattedText` component (`**bold**`, bullet lists, numbered lists, paragraphs) for `SamadhanDetailPage`, `SabhiSamadhanDetailPage`, and Admin Q&A preview modal.
- Fixed stale related answers and unintended video autoplay across answer navigations in `SamadhanDetailPage`.
- Added loading states, direct API fallbacks, true 404 handling, and Edit→New state resets in `AdminSessionDetailPage`, `AdminSessionFormPage`, and `AdminQAEditorPage`.
- Auto-detected Devanagari script when converting Hindi visitor submissions into Draft Q&As.
- Added atomic status+note updates and a full status selector (`pending`/`reviewed`/`shortlisted`/`answered`/`archived`) in `AdminSubmissionDetailPage`.
- Removed duplicate dashboard fetch and formatted Answer IDs cleanly in `AdminDashboardPage`.
- Updated `AdminLoginPage` with email format validation and accurate email-only labels.
- Aligned `SubmitJigyasaPage` validation with backend rules and removed fake hardcoded reference ID fallback on `SubmitSuccessPage`.
- Replaced developer placeholder copy in `NotFoundPage` with a clean production 404 page.
- Added image load error fallbacks and empty-state hiding to `PunyarjakSection`, plus double-submit guards in `AdminSettingsPage` and category validation in `AdminQABulkPage`.
- Added `Escape`-key dismissal and body scroll locking on mobile drawers and preview modal.
- Added per-route bilingual `document.title` synchronization in `App.tsx`.
- Configured vendor bundle splitting (`react-vendor`, `router-vendor`, `icons-vendor`) in `vite.config.ts`.
