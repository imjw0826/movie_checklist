# PLANNING.md — Technical Planning

Architecture decisions, constraints, and technical direction.

## Stack Rationale

| Choice | Why |
|--------|-----|
| Next.js App Router | File-based routing; easy deployment to Vercel |
| Firebase Auth + Firestore | No backend to maintain; real-time sync out of the box |
| Client-only data access | Avoids server cost; Firestore rules handle auth server-side |
| Single globals.css | Simple app; BEM naming is enough without CSS modules overhead |
| Vitest | Fast; compatible with Next.js without extra config |

## Key Architectural Decisions

**No server components or API routes.** All data flows through Firebase client SDK directly from the browser. Firestore security rules are the sole enforcement layer — this is intentional.

**Catalog as a single Firestore document.** `catalog/main` holds all directors and movies as one array. Simpler than per-director subcollections for a fixed 50-director dataset. Entire catalog is re-written on each admin save.

**Optimistic updates with a pending counter.** `useMovieStates` applies watch/rating changes immediately in local state, then writes to Firestore. A counter tracks in-flight writes; the sync indicator reflects this.

**Seed data fallback.** If `catalog/main` doesn't exist in Firestore yet, the app falls back to `src/data/directors.ts`. This makes local dev work without any Firestore setup.

**Shell + Content split pattern.** Each page has an outer component (e.g., `ChecklistApp`) that waits for auth, then renders a keyed inner component (`ChecklistAppContent`). The `key={user.uid}` ensures all hooks reinitialize on user change.

## Deployment

- Host: Vercel (recommended) — zero-config Next.js deployment
- Firebase: separate project for prod vs. dev (use different `.env.local` files)
- Firestore rules must be deployed separately: `firebase deploy --only firestore:rules`
- No CI/CD configured — manual deploys

## Potential Future Work

- **Invite-only signup:** Add email allowlist in Firestore for sign-up gating (requires public-readable config doc or a Cloud Function)
- **Movie poster/metadata:** Integrate TMDB API for auto-fill when adding films in admin
- **Export:** Download watch history as CSV or JSON
- **Multiple catalogs:** Support thematic lists beyond the default 50 directors
