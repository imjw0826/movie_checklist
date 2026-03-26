# TASKS.md — Task Tracker

Update this file as work progresses. Use `@TASKS.md` in a Claude Code session to give context on what's in progress or backlog.

## Format

```
- [ ] todo
- [~] in progress
- [x] done
```

---

## In Progress

- [~] Movie row layout — title area too narrow, empty space on the right at wide viewports

## Backlog

- [ ] Fix movie row layout at wide viewports so title fills available width and star rating reaches the right edge
- [ ] Invite-only signup — gate account creation to an email allowlist
- [ ] TMDB integration for auto-filling movie metadata in the admin editor
- [ ] Export watch history (CSV or JSON)

## Done

- [x] Director card gradient disappears when card is opened (bug fix)
- [x] Reduce movie row height
- [x] Star rating area extended horizontally to fill right whitespace
- [x] Admin page access report
- [x] Settings page centered on screen
- [x] Directors sorted by birth year (oldest first)
- [x] Email allowlist for admin access (Firestore `config/admins`)
- [x] Admin email list hidden from non-admins (Firestore rule fix)
- [x] Admin revocation is now real-time (`onSnapshot` in `useAdmin`)
- [x] Firebase auth errors mapped to Korean messages
