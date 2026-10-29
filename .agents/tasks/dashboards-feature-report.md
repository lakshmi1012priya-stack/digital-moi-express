# Dashboards Feature Report

## Summary

Implemented the "Separate Bride vs. Groom Gift Collection Dashboards" feature for Digital Moi Express.

## Files Created

| File | Purpose |
|------|---------|
| `lib/dashboardUtils.ts` | Pure functions `getBrideTotalAndGuests` / `getGroomTotalAndGuests` — filter and A-Z sort transactions by recipient |
| `hooks/useDashboard.ts` | Client hook wrapping both dashboard utils with `useMemo`, returns `{ bride, groom, combined }` |
| `components/ledger/RecipientFilterTabs.tsx` | Tab-pill component for All / Bride Only / Groom Only filtering with live counts |
| `app/bride/page.tsx` | Bride's Collection Hub — rose/pink theme, live total, A-Z guest list, search, QuickViewModal |
| `app/groom/page.tsx` | Groom's Collection Hub — blue/indigo theme, live total, A-Z guest list, search, QuickViewModal |

## Files Modified

| File | Change |
|------|--------|
| `components/pay/PaymentForm.tsx` | Recipient buttons: larger (`px-5 py-3 text-base font-semibold rounded-xl`), filled active state (`bg-violet-600`), emoji labels (`💍 Bride`, `🎊 Groom`, `💝 Both`), helper text added under legend |
| `app/ledger/page.tsx` | Added `RecipientFilterTabs` below header, above SearchBar; search scoped within active tab; header totals always from all transactions |
| `app/layout.tsx` | Nav updated to: Pay | 💍 Bride | 🎊 Groom | Ledger |
| `lib/mockData.ts` | Added 3 transactions: MOI-100006 (Deepa Krishnan, BRIDE), MOI-100007 (Muthu Selvam, GROOM), MOI-100008 (Saranya Mohan, BOTH) |
| `lib/csv.ts` | Added `titleCaseRecipient` helper; CSV now exports "Bride"/"Groom"/"Both" instead of raw uppercase |

## Build Result

- `npx tsc --noEmit` — ✅ PASS (0 errors)
- `npm run build` — ✅ PASS (exit 0, 11 pages, compiled in 29s)

## Route Map

| Route | Page |
|-------|------|
| `/bride` | Bride's Collection Hub |
| `/groom` | Groom's Collection Hub |
| `/ledger` | Master Ledger (with recipient filter tabs) |

## Edge Cases & Notes

- **BOTH transactions** appear in both bride and groom dashboards with the full amount (no splitting), matching the spec.
- **Header totals** on `/ledger` always show combined all-time figures; tab counts reflect per-recipient membership.
- **Search** resets when switching tabs to avoid stale cross-tab results.
- `types/index.ts` was not modified — `recipient: Recipient` field already existed.
- Mock data uses `phoneNumber` as optional (`undefined`) where not supplied, matching `MoiTransaction` interface.
- The AWS demo-mode warnings in the build log (`AWS_ACCESS_KEY_ID not configured`) are pre-existing and unrelated to this feature.
