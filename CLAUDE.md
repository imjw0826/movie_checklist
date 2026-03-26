# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start development server
npm run build    # Production build
npm run lint     # ESLint
npm test         # Run Vitest unit tests
npx vitest run src/test/catalog.test.ts  # Run a single test file
```

## Architecture

Next.js 16 App Router app (all routes under `src/app/`) with Firebase Auth + Firestore for backend. UI is almost entirely client components (`"use client"`). No server actions or API routes — all data access happens directly from the browser via the Firebase client SDK.

**Routing:**
- `/` → `ChecklistApp` — main watch-list interface (auth-protected)
- `/login` → `LoginPanel` — email/password sign-in and sign-up
- `/admin` → `AdminApp` — catalog editor (admin-only)
- `/settings` → `SettingsApp` — account info and logout

Each route's page file just wraps a guard + app component. Guards (`AuthGuard`, `AdminGuard`) handle redirect logic and render a loading screen while auth state resolves.

**Component pattern:** Pages use an outer shell component (`ChecklistApp`, `SettingsApp`, etc.) that checks `useAuth()` and splits into a keyed inner component (`ChecklistAppContent`) once a user is confirmed. This prevents hook re-runs on uid changes.

## Firestore Structure

```
/users/{uid}/movieStates/{movieId}  — per-user watch state
/catalog/main                        — shared director/movie catalog document
/config/admins                       — { emails: string[] } admin allowlist (Console-only writes)
```

Admin access is determined by checking if the user's email is in `config/admins.emails` (via `useAdmin` hook). Firestore rules enforce this server-side for catalog writes.

## Data Flow

**Catalog:** `useCatalog` subscribes to `catalog/main` via `onSnapshot`. Falls back to seed data in `src/data/directors.ts` if the Firestore document doesn't exist yet.

**Movie states:** `useMovieStates` subscribes to the user's `movieStates` subcollection. Optimistic updates are applied immediately; a `pendingCount` tracker drives the sync status UI.

**Catalog seed data:** `src/data/directors.ts` contains 50 directors sorted by birth year (oldest first), each with a `sortOrder` matching their position.

## Key Types (`src/types/movie.ts`)

```ts
Director { id, nameKo, nameOriginal, sortOrder, movies: Movie[] }
Movie     { id, directorId, titleKo, titleOriginal, year }
MovieState { movieId, watched, rating: RatingValue | null, updatedAt }
RatingValue = 0.5 | 1 | 1.5 | 2 | 2.5 | 3 | 3.5 | 4 | 4.5 | 5
SyncSnapshot { lastSyncedAt, pendingCount }
```

## Utilities (`src/lib/catalog.ts`)

All filtering, search, and progress calculation logic lives here. `getVisibleDirectors()` is the main entry point — it combines search and filter. Search handles Korean IME via composition events in `ChecklistView`.

## Firebase Setup

Configured via `NEXT_PUBLIC_FIREBASE_*` env vars. The app renders a `SetupPanel` fallback when Firebase isn't configured (i.e., in local dev without `.env.local`). Auth and Firestore are initialized in `src/lib/firebase/client.ts`.

## Styling

Single global CSS file at `src/app/globals.css`. BEM-like class naming (`.director-card`, `.director-card--open`, `.movie-row--watched`). CSS custom properties for theming (e.g., `--card-progress` for gradient fill on director cards). Responsive breakpoint at 860px.

## Security Report

### What's correctly secured

- **Firestore rules are the real enforcement layer.** All client-side guards (`AuthGuard`, `AdminGuard`) are UX conveniences only — the actual access control is enforced in `firestore.rules`.
- **User data isolation.** `users/{uid}/movieStates/**` rules verify `request.auth.uid == userId`, so users can only read and write their own watch states.
- **Catalog write access.** Only email addresses in `config/admins.emails` can modify `catalog/main`, enforced server-side via `get()` in Firestore rules.
- **Admin list is immutable from the app.** `config/admins` has `allow write: if false` — it can only be modified via Firebase Console.
- **No injection vectors.** React escapes all rendered content; no `dangerouslySetInnerHTML` is used. Firebase SDK parameterizes all Firestore queries.
- **`uid` is derived from Firebase auth state**, never from user-controlled input.
- **Movie state is normalized** before writing (`normalizeMovieState` in `src/lib/catalog.ts`), preventing invalid data from reaching Firestore.

### Known limitations to be aware of

| # | Issue | Impact | Status |
|---|-------|--------|--------|
| 1 | **Admin email list was visible to all authenticated users.** | Any logged-in user could enumerate admin emails. | ✅ Fixed — `config/admins` read rule now requires the requester's email to be in the `emails` array. Non-admins receive a permission-denied error, which `useAdmin` handles as `isAdmin = false`. |
| 2 | **Admin revocation was not real-time.** | A removed admin stayed admin until page reload. | ✅ Fixed — `useAdmin` now uses `onSnapshot`; revocation takes effect immediately when the `config/admins` document changes. |
| 3 | **Open sign-up — any email can register.** | Uninvited users can create accounts and read the full catalog. | ⚠️ Open — only a concern if the catalog is meant to be private. To lock it down, add Firebase App Check or disable Email/Password sign-up in Firebase Console and create accounts manually. |
| 4 | **`NEXT_PUBLIC_FIREBASE_*` vars are bundled into the client.** | Firebase config is publicly visible in the browser. | ✅ By design — Firebase web keys are not secrets; security is enforced by Firestore rules. |
| 5 | **Raw Firebase error messages were surfaced to users.** | Strings like `"Firebase: Error (auth/user-not-found)"` leaked internal detail. | ✅ Fixed — `getAuthErrorMessage()` in `src/lib/firebase/auth.ts` maps Firebase error codes to Korean strings. |
