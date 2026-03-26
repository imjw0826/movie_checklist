# PRD.md — Product Requirements Document

Personal movie checklist app centered around directors, not individual films.

## Problem

Tracking which films you've watched across 50 curated directors is hard to do in a spreadsheet or generic app. Progress per director (how many of their films you've seen) is the key metric, not a flat list.

## Users

- Primary: personal use — one main user tracking their own watch history
- Secondary: a small invited group sharing the same catalog but individual watch states

## Core Features

### Checklist (/)
- Directors listed by birth year (oldest first), each with progress indicator
- Expand a director to see their filmography with watch status and rating
- Toggle watched/unwatched per film
- Half-star ratings (0.5–5.0)
- Search by Korean or original title / director name
- Filter: all / watched / unwatched / rated
- Sync status indicator (pending writes vs. last synced)

### Admin Catalog Editor (/admin)
- Add / edit / remove directors and their films
- Admin access controlled by email allowlist in Firestore (`config/admins`)
- Changes are saved to Firestore and immediately visible to all users

### Auth (/login, /settings)
- Email + password authentication via Firebase Auth
- Settings page: account info, logout, admin link if applicable

## Out of Scope
- Social features (following, sharing lists)
- Movie metadata fetch (posters, descriptions) from external APIs
- Mobile app
- Watchlist / want-to-watch state (binary watched/unwatched only)

## Design Constraints
- Korean-first UI (all labels, errors, and messages in Korean)
- Single global CSS file — no CSS-in-JS or component-scoped styles
- No server-side rendering — all data fetched client-side via Firebase SDK
