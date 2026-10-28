# Build Verification Report — Digital Moi Express

## Build Exit Code

**0** — Success

## Pages Built

| Route         | Type   | First Load JS |
|---------------|--------|---------------|
| `/`           | Static | 101 kB        |
| `/_not-found` | Static | 102 kB        |
| `/ledger`     | Static | 230 kB        |
| `/pay`        | Static | 233 kB        |

All four routes compiled and generated as static content.

## Warnings Encountered & Resolutions

| Issue | Resolution |
|-------|-----------|
| Stale `.next` build cache caused a `EINVAL: readlink` error on the second build run after adding the navigation header. | Cleared `.next` directory with `Remove-Item -Recurse -Force .next` and re-ran `npm run build`. Subsequent build passed cleanly. |
| No TypeScript errors, no ESLint warnings in either build run. | No action required. |

## Changes Made in This Task

1. **`tailwind.config.ts`** — Added `./hooks/**/*.{js,ts,jsx,tsx}` to the `content` array so any hook-file Tailwind classes are picked up during the production build.

2. **`app/layout.tsx`** — Added a persistent navigation header that renders on every page:
   - Logo (`/logo.svg`) + app name on the left
   - `Pay` and `Ledger` links on the right
   - Uses `next/link` for client-side navigation

## Demo Mode Status

**Working** — `isMockMode()` in `lib/mockData.ts` returns `true` when `NEXT_PUBLIC_FIREBASE_PROJECT_ID === "your-project-id"`, which matches the placeholder value set in `.env.local`. In this mode:

- `getActiveEvent()` returns `MOCK_EVENT` (Suresh & Priya, Raja Mahal Chennai, 2026-10-28).
- `writeTransaction()` pushes to the in-memory `mockTransactionStore` and notifies all active `mockListeners`.
- `subscribeToTransactions()` returns the pre-seeded 5-transaction dataset immediately and subscribes to future writes via `mockListeners`.

No Firebase credentials are required to run the app in demo mode.
