# Implementation Plan — Bride vs. Groom Gift Collection Dashboards

All paths are absolute. Each item leaves the codebase in a buildable state.
Build command: `npm run build` (Next.js 15, App Router, TypeScript strict)
Lint command: `npm run lint`

---

- [ ] 1. Add 3 more mock transactions to `lib/mockData.ts`
      Add MOI-100006 (BRIDE — "Lakshmi Venkat", Koramangala, Bengaluru, ₹3001, UPI),
      MOI-100007 (GROOM — "Manoj Reddy", Madhapur, Hyderabad, ₹2501, CASH),
      MOI-100008 (BOTH — "Nirmala Devi", Besant Nagar, Chennai, ₹1501, UPI).
      These bring the total mock dataset to 8 transactions, giving both dashboards
      enough data to show a non-trivial list.
      Files: `lib/mockData.ts`
      Verify: `npm run build` — TypeScript compilation exits 0. No `tsc` errors on the file.

- [ ] 2. Title-case the recipient value in CSV export
      In `lib/csv.ts`, inside the `transactionsToCSV` rows map, replace `t.recipient`
      with a helper: `"BRIDE" → "Bride"`, `"GROOM" → "Groom"`, `"BOTH" → "Both"`.
      Add a pure `formatRecipient(r: string): string` function at the top of the file
      and call it in the row builder. No change to any other file.
      Files: `lib/csv.ts`
      Verify: `npm run build` exits 0.

- [ ] 3. Create `lib/dashboardUtils.ts` — pure filtering/aggregation utilities
      Export two pure functions (no hooks, no side effects):
      ```ts
      export function getBrideTotalsAndGuests(transactions: MoiTransaction[]): {
        total: number;
        guests: MoiTransaction[];
      }
      export function getGroomTotalsAndGuests(transactions: MoiTransaction[]): {
        total: number;
        guests: MoiTransaction[];
      }
      ```
      Business logic (per spec): count the FULL amount for BRIDE transactions toward bride,
      count the FULL amount for GROOM transactions toward groom, count the FULL amount for
      BOTH transactions toward BOTH totals (i.e., each dashboard includes BOTH records).
      Each function also returns the sorted (A–Z `localeCompare`) guest list for the
      respective dashboard — bride includes `recipient === "BRIDE" || recipient === "BOTH"`,
      groom includes `recipient === "GROOM" || recipient === "BOTH"`.
      Import `MoiTransaction` from `@/types`.
      Files: `lib/dashboardUtils.ts` (new file)
      Verify: `npm run build` exits 0.

- [ ] 4. Create `hooks/useDashboard.ts` — thin hook wrapping useTransactions + dashboardUtils
      ```ts
      "use client";
      export function useDashboard(eventId: string, side: "bride" | "groom") {
        // calls useTransactions(eventId)
        // derives totalsAndGuests via getBrideTotalsAndGuests or getGroomTotalsAndGuests
        // returns { transactions (all), guests (filtered+sorted), total, loading }
      }
      ```
      `transactions` (the full unfiltered list) is returned so callers can compute
      overall event totals if needed. `guests` is the filtered, A-Z sorted slice for
      the given side.
      Files: `hooks/useDashboard.ts` (new file)
      Verify: `npm run build` exits 0.

- [ ] 5. Update `components/pay/PaymentForm.tsx` — prominent recipient toggle buttons
      Replace the current small radio-label buttons for the `recipients` array with
      larger, visually prominent toggle cards that fill solid violet when active:
      - Order: `[ 💍 Bride ]`, `[ 🎊 Groom ]`, `[ 💝 Both ]`  (value order: BRIDE, GROOM, BOTH)
      - Active state: `bg-violet-600 text-white border-violet-600` (filled solid violet)
      - Inactive state: `border-gray-200 bg-white text-gray-600 hover:border-violet-400`
      - Each button: `flex-1 py-3 rounded-xl text-sm font-semibold text-center` with the emoji
        on its own line (`text-xl`) and the label below it.
      - Keep the `sr-only` radio `<input>` inside for accessibility.
      - Do NOT change any other fieldset, logic, or submission code.
      Files: `components/pay/PaymentForm.tsx`
      Verify: `npm run build` exits 0; `npm run lint` exits 0.

- [ ] 6. Create `components/ledger/RecipientFilterTabs.tsx` — tab-switcher component
      A single presentational component (no hooks):
      ```tsx
      type RecipientFilter = "ALL" | "BRIDE" | "GROOM";
      interface RecipientFilterTabsProps {
        active: RecipientFilter;
        onChange: (filter: RecipientFilter) => void;
      }
      ```
      Render three pill tabs: `[ 🎉 All Gifts ]`, `[ 💍 Bride Only ]`, `[ 🎊 Groom Only ]`.
      Active pill: `bg-violet-600 text-white`. Inactive: `bg-white text-gray-600 border border-gray-200 hover:border-violet-300`.
      Wrap in a `<div role="tablist" aria-label="Filter gifts by recipient">` for accessibility.
      Each tab is a `<button role="tab" aria-selected={active === value}>`.
      Files: `components/ledger/RecipientFilterTabs.tsx` (new file)
      Verify: `npm run build` exits 0.

- [ ] 7. Update `app/ledger/page.tsx` — add RecipientFilterTabs and filtered display
      Add `RecipientFilter` state defaulting to `"ALL"`. Import `RecipientFilterTabs`
      and render it between `LedgerHeader` and `SearchBar`.
      Derive `displayTransactions` from `transactions` filtered by the active tab
      (ALL → no filter, BRIDE → `recipient === "BRIDE" || recipient === "BOTH"`,
      GROOM → `recipient === "GROOM" || recipient === "BOTH"`), then pass
      `displayTransactions` (not `transactions`) into `useSearch` so search operates
      within the current tab.
      `LedgerHeader` always receives totals computed from the full unfiltered
      `transactions` array (all-event combined), so those numbers never change
      when tabs switch.
      `SearchBar` receives `totalCount={displayTransactions.length}` and
      `filteredCount={filteredTransactions.length}`.
      CSV export always exports the full `transactions` array (no tab filter applied).
      Files: `app/ledger/page.tsx`
      Verify: `npm run build` exits 0; `npm run lint` exits 0.

- [ ] 8. Create `app/bride/page.tsx` — Bride's Collection Dashboard
      A `"use client"` page component. Uses `useDashboard(EVENT_ID, "bride")` and
      `useEvent(EVENT_ID)`. Optionally also `useSearch` for the search box.
      Layout (rose/pink colour scheme — use `from-rose-600 to-pink-400` gradients):
      ```
      ┌─────────────────────────────────────────────────────┐
      │  💍  Priya's Gift Collection Hub  (dynamic brideName)│  ← rose gradient header card
      │  Total Gifted to Bride: ₹X,XXX   Guests: N          │
      └─────────────────────────────────────────────────────┘
      [ 🔍 Search guests... ]
      ┌─ Guest Ledger ──────────────────────────────────────┐
      │  (reuse <LedgerTable transactions={guests} .../>)    │
      └─────────────────────────────────────────────────────┘
      ```
      - Stat card uses rose gradient: `bg-gradient-to-r from-rose-600 to-pink-400`.
      - Total shown is `total` from `useDashboard` (bride total = BRIDE + BOTH full amounts).
      - Guest list is `guests` from `useDashboard` (BRIDE + BOTH, sorted A-Z).
      - Search is `useSearch(guests, searchQuery)` — stays within bride's guests only.
      - Reuse the existing `<LedgerTable>` and `<QuickViewModal>` components unchanged.
      - Page title/h1: `"{brideName}'s Gift Collection Hub"` (fallback `"Bride's Gift Collection Hub"`).
      - `EVENT_ID` constant: `process.env.NEXT_PUBLIC_ACTIVE_EVENT_ID ?? "wedding-2026-10-28"`.
      Files: `app/bride/page.tsx` (new file)
      Verify: `npm run build` exits 0; `npm run lint` exits 0.

- [ ] 9. Create `app/groom/page.tsx` — Groom's Collection Dashboard
      Mirror of item 8 for the groom. Uses `useDashboard(EVENT_ID, "groom")`.
      Colour scheme: blue (`from-blue-700 to-sky-500` gradient).
      - Page title/h1: `"{groomName}'s Gift Collection Hub"` (fallback `"Groom's Gift Collection Hub"`).
      - Total shown = GROOM + BOTH full amounts.
      - Guest list = GROOM + BOTH, sorted A-Z.
      - Search within groom's guests.
      - Reuse `<LedgerTable>` and `<QuickViewModal>` unchanged.
      Files: `app/groom/page.tsx` (new file)
      Verify: `npm run build` exits 0; `npm run lint` exits 0.

- [ ] 10. Update `app/layout.tsx` — add Bride and Groom nav links
       In the nav `<div className="flex gap-1">`, change the link order to:
       `Pay | 💍 Bride | 🎊 Groom | Ledger`
       Use the same `px-3 py-1.5 rounded-lg text-sm font-medium` class pattern already
       present for Pay and Ledger. Bride link: `href="/bride"`, Groom link: `href="/groom"`.
       No other changes to layout.tsx.
       Files: `app/layout.tsx`
       Verify: `npm run build` exits 0; `npm run lint` exits 0.

---

## Dependency order summary

Items 1–2 are independent of each other (both touch lib files with no cross-dependency).
Item 3 depends on nothing (pure utility, no imports changed).
Item 4 depends on item 3 (imports dashboardUtils).
Items 5–6 are independent of each other and of 3–4.
Item 7 depends on item 6 (imports RecipientFilterTabs).
Items 8–9 depend on item 4 (import useDashboard).
Item 10 depends on items 8–9 being created (links must resolve).

Recommended execution order: 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10.

## Assumptions

- `BOTH` transactions appear in BOTH bride and groom guest lists, and the full amount
  counts toward each total. This matches the spec ("count the full amount toward both").
- No new components are created for the dashboards — the existing `LedgerTable`,
  `LedgerHeader` (adapted inline), `SearchBar`, and `QuickViewModal` are reused to keep
  the surface area small and avoid duplication.
- The bride and groom pages do NOT include a CSV export button (that remains a master
  ledger feature only). If needed later, it is trivial to add by calling `transactionsToCSV`
  on the filtered `guests` list.
- `useEvent` is called in bride/groom pages to retrieve `brideName`/`groomName` dynamically
  from `MOCK_EVENT`; it does not need any modification.
- No new routes need to be added to `next.config.*` — App Router picks them up automatically.
