# Separate Bride/Groom Gift Collection Dashboards

The change adds two per-recipient dashboard pages (`/bride`, `/groom`), a tab-filter pill strip to the master ledger, a `RecipientFilterTabs` component, pure utility functions in `dashboardUtils.ts`, a `useDashboard` hook, and wires all of it together through the existing `useTransactions` + `useSearch` infrastructure. The spec requirement to count `BOTH` transactions at full amount toward both totals is honoured: both filter functions include `BOTH` recipients without any split. Navigation in `layout.tsx` now has all four links.

Watch for: **(1) confirmed** — polling-based "real-time" sync (10-second interval) does not meet the spec's instant-update requirement; a payment made on a guest's phone can take up to 10 seconds to appear. **(2) confirmed** — `useTransactions` silently swallows every fetch error, so both dashboard pages show stale data with no visible error state.

**Verdict**: NEEDS_CHANGES

---

## High-level view

`dashboardUtils.ts` is the correctness core. Both `getBrideTotalAndGuests` and `getGroomTotalAndGuests` filter for their own recipient OR `"BOTH"`, then sum across the included rows — so a ₹1,501 BOTH gift contributes ₹1,501 to the bride total and ₹1,501 to the groom total independently, matching the spec. The A-Z sort uses `localeCompare` with `sensitivity: "base"`.

The ledger tab filter replicates the same BRIDE/BOTH and GROOM/BOTH inclusion logic inline. Header stats (`totalAmount`, `transactions.length`) are always derived from the unfiltered `transactions` array regardless of active tab, so switching tabs cannot alter the combined totals. Search resets on tab change, preventing cross-tab query leakage.

Both dashboard pages are thin: they call `useDashboard` for the pre-filtered, sorted guest list, pipe it through the existing `useSearch` fuzzy hook, and hand the result to the same `LedgerTable`, `SearchBar`, and `QuickViewModal` components that the main ledger uses.

The synchronisation model is polling, not event-driven. `useTransactions` fires every 10 seconds on a `setInterval`. The spec says "update instantly without requiring a page refresh." A 10-second polling cycle is not instant. The bride and groom pages each instantiate their own `useTransactions(EVENT_ID)` call, so three independent polling intervals run concurrently when all three pages are open in separate tabs.

`useTransactions` silently discards every error in its `catch` block. On the bride and groom pages there is no error state, so network failures or DynamoDB misconfigurations leave the dashboard showing a blank guest list with ₹0 total and no explanation to the user.

---

<details>
<summary>Issues (2)</summary>

1. **Polling latency violates spec** — `useTransactions` polls every 10 seconds; the spec requires instant updates when a guest pays. Replace `setInterval` with a WebSocket or SSE subscription (or a DynamoDB Streams-backed API route) so dashboards reflect payments in real time. Both `/bride` and `/groom` pages will inherit the fix automatically since they both call `useTransactions`.

2. **Silent error swallow on fetch** — the `catch` block in `useTransactions` discards all errors. The bride and groom pages have no loading-error UI; on any fetch failure they silently display ₹0 and an empty list. Add an `error` state to `useTransactions` and surface it in the dashboard pages (e.g., an error banner).

</details>

---

<details>
<summary>Details</summary>

### Polling vs real-time sync

`useTransactions` uses `setInterval(fetchData, 10_000)`. Under normal network conditions the lag is 0–10 seconds. Under degraded conditions (slow DynamoDB response, Lambda cold start) it can exceed that, and the `catch` block suppresses the failure entirely, leaving the displayed count frozen at the last successful poll.

The bride and groom pages each create independent `useTransactions` hook instances. When both pages plus the ledger are open simultaneously, three parallel polling loops hit the same API route at potentially overlapping intervals.

### Silent error handling

```ts
} catch {
  // Silently ignore fetch errors
}
```

No `error` state is set. Both dashboard pages render `bride.total = 0` and `bride.guests = []` on any fetch failure, indistinguishable from "no gifts yet." An operator looking at the dashboard during a network hiccup has no signal that the data may be stale.

### LedgerTable mobile card — raw recipient label

On mobile, `LedgerTable` renders `{tx.recipient}` directly inside a `Badge` (displays "BRIDE", "GROOM" in all-caps). This is pre-existing and not introduced in this diff, but the gap is now visible: the CSV title-cases the recipient correctly while the mobile UI still shows the raw enum.

</details>

---

<details>
<summary>File map</summary>

| File | Change |
|------|--------|
| `lib/dashboardUtils.ts` | New — pure filter+sort+sum functions for bride and groom guests |
| `hooks/useDashboard.ts` | New — memoised wrapper hook returning `{ bride, groom, combined }` |
| `components/ledger/RecipientFilterTabs.tsx` | New — pill tab component with ARIA tablist |
| `app/bride/page.tsx` | New — Bride's Collection Hub page |
| `app/groom/page.tsx` | New — Groom's Collection Hub page |
| `app/ledger/page.tsx` | Modified — adds `RecipientFilterTabs`, scopes search within active tab, keeps header totals unfiltered |
| `app/layout.tsx` | Modified — adds Bride and Groom nav links |
| `components/pay/PaymentForm.tsx` | Modified — larger recipient buttons, filled active state, emoji labels |
| `lib/csv.ts` | Modified — `titleCaseRecipient` helper applied to Recipient column |
| `lib/mockData.ts` | Modified — three new test transactions covering BRIDE, GROOM, and BOTH |
| `.agents/tasks/dashboards-feature-report.md` | New — coder's build report (non-production) |

Full diff: `git show HEAD` in the workspace root.

</details>
