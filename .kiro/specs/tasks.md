# Implementation Tasks — Digital Moi Express

## Task Overview

| # | Task | Key Deliverables | Status |
|---|---|---|---|
| 1 | Project Initialization | Next.js 15, dependencies, config files | ✅ Done |
| 2 | Data Layer & Types | TypeScript interfaces, AWS DynamoDB, mock data, lib utilities, 4 hooks | ✅ Done |
| 3 | Payment Page (`/pay`) | QR code, form, validation, receipt modal, S3 upload, SNS SMS | ✅ Done |
| 4 | Ledger Page (`/ledger`) | Totals header, A-Z table, search, filter tabs, quick view modal, CSV export | ✅ Done |
| 5 | CSV Export, Offline Fallback & Integration | CSV download, localStorage sync, end-to-end wiring | ✅ Done |
| 6 | AWS Migration | DynamoDB, S3, SNS, API routes, Amplify config | ✅ Done |
| 7 | Bride / Groom Dashboards | `/bride`, `/groom` routes, RecipientFilterTabs, dashboardUtils | ✅ Done |
| 8 | Kiro Integration | Steering files, hooks (lint, typecheck, AWS boundary, API review), MCP config | ✅ Done |
| 9 | Deployment to AWS Amplify | Connect repo, set env vars, go live | ⏳ Pending |

---

## Task 1 — Project Initialization

**Goal:** Bootstrap a production-ready Next.js 14 project with all required dependencies installed and base configuration complete.

### Subtasks

- [ ] **1.1** Scaffold Next.js 14 project with App Router, TypeScript (strict), and Tailwind CSS in the workspace root `c:\Users\laksh\OneDrive\Attachments\Desktop\digital_moi_express`.
  - Command: `npx create-next-app@latest . --ts --tailwind --app --src-dir=false --import-alias="@/*" --eslint`
  
- [ ] **1.2** Install all required runtime dependencies:
  - `firebase` (Firestore SDK)
  - `qrcode.react` + `@types/qrcode.react` (if not bundled)
  - `html-to-image`
  - `lucide-react`
  - `fuse.js`

- [ ] **1.3** Configure `tailwind.config.ts`:
  - Add `Inter` font variable.
  - Extend theme with the brand color palette (`violet`, `emerald`, `amber` custom shades).
  - Ensure `content` paths include `app/**`, `components/**`.

- [ ] **1.4** Configure `next.config.ts`:
  - Set `reactStrictMode: true`.
  - Add Firebase environment variable prefix allowlist if needed.

- [ ] **1.5** Set up `app/layout.tsx`:
  - Import `Inter` via `next/font/google`.
  - Set `<html lang="en">`, `<body>` with base background class.
  - Add global `<ToastProvider>` context wrapper (create a minimal context for toasts).

- [ ] **1.6** Create `.env.local` with Firebase config placeholders:
  ```
  NEXT_PUBLIC_FIREBASE_API_KEY=
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
  NEXT_PUBLIC_FIREBASE_PROJECT_ID=
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
  NEXT_PUBLIC_FIREBASE_APP_ID=
  NEXT_PUBLIC_ACTIVE_EVENT_ID=
  ```

- [ ] **1.7** Create `public/logo.svg` — a minimal SVG logo for the app (gift/rupee icon with brand text).

- [ ] **1.8** Verify: `npm run build` passes with zero TypeScript errors and zero Tailwind warnings.

### Acceptance Criteria
- `npm run dev` starts without error.
- `npm run build` produces a clean build.
- All dependencies appear in `package.json`.
- `.env.local` is present and listed in `.gitignore`.

---

## Task 2 — Data Layer & Types

**Goal:** Define all TypeScript types, initialize Firebase, implement all data utilities (Firestore helpers, receipt utilities, offline storage, CSV serializer, validators), and seed mock event data.

### Subtasks

- [ ] **2.1** Create `types/index.ts` with complete TypeScript interfaces:
  - `Event`, `MoiTransaction`, `PaymentFormData`, `FormErrors`
  - Enums/union types: `PaymentMethod`, `PaymentStatus`, `Recipient`

- [ ] **2.2** Create `lib/firebase.ts`:
  - Initialize Firebase app (guard against re-initialization with `getApps().length` check).
  - Export `db` (Firestore instance) and `app`.

- [ ] **2.3** Create `lib/firestore.ts` with the following exported functions:
  - `getActiveEvent(eventId: string): Promise<Event | null>`
  - `writeTransaction(tx: MoiTransaction): Promise<void>` (includes uniqueness retry for receipt ID)
  - `getTransactions(eventId: string): Promise<MoiTransaction[]>` (one-time fetch)
  - `subscribeToTransactions(eventId: string, callback: (txs: MoiTransaction[]) => void): Unsubscribe` (real-time listener)

- [ ] **2.4** Create `lib/receipt.ts`:
  - `generateReceiptId(): string` — returns `MOI-XXXXXX`
  - `normalizeGuestName(name: string): string` — trim + title-case
  - `buildUpiQrValue(upiId: string, amount: number | null, eventTitle: string): string` — UPI deep link builder

- [ ] **2.5** Create `lib/offline.ts`:
  - `savePendingTransaction(tx: MoiTransaction): void`
  - `getPendingTransactions(): MoiTransaction[]`
  - `removePendingTransaction(id: string): void`
  - `isLocalStorageAvailable(): boolean`

- [ ] **2.6** Create `lib/csv.ts`:
  - `transactionsToCSV(transactions: MoiTransaction[]): string`
  - `downloadCSV(content: string, filename: string): void`

- [ ] **2.7** Create `lib/validations.ts`:
  - `validatePaymentForm(data: PaymentFormData): FormErrors` — returns empty object `{}` if valid
  - Rules: Name ≥ 2 chars, Address ≥ 2 chars, Phone = 10 digits (if non-empty), Amount > 0

- [ ] **2.8** Create all React hooks:
  - `hooks/useEvent.ts` — fetches active event on mount, returns `{ event, loading, error }`
  - `hooks/useTransactions.ts` — real-time Firestore subscription, returns `{ transactions, loading }`
  - `hooks/useSearch.ts` — takes `transactions[]` + `query` string, returns Fuse.js filtered + A-Z sorted list
  - `hooks/useOfflineSync.ts` — listens to `online`/`offline` events, returns `{ isOnline, pendingCount }`, triggers sync on going online

- [ ] **2.9** Seed mock event: add a helper script `scripts/seed-event.ts` that writes one `Event` document to Firestore (for development and testing).

- [ ] **2.10** Verify: TypeScript compiler reports zero errors across all `lib/` and `hooks/` files.

### Acceptance Criteria
- All types compile cleanly in strict mode.
- `lib/firestore.ts` functions are callable and return the correct shaped types.
- `lib/validations.ts` correctly rejects invalid inputs and accepts valid ones (verified by manual tests or inline test calls).
- Hooks resolve without runtime errors when Firestore credentials are configured.

---

## Task 3 — Payment Page (`/pay`)

**Goal:** Build the complete public-facing payment page with event header, live UPI QR code, validated payment form, and the dual digital receipt modal with download and WhatsApp share.

### Subtasks

- [ ] **3.1** Create primitive UI components in `components/ui/`:
  - `Button.tsx` — variants: `primary`, `secondary`, `ghost`; props: `onClick`, `disabled`, `loading`, `children`, `className`
  - `Input.tsx` — wraps `<input>` with `<label>`, error message slot, `id` auto-linking
  - `Badge.tsx` — color variants: `success`, `warning`, `info`
  - `Modal.tsx` — overlay + centered card, focus trap, Escape key closes, `onClose` prop
  - `Toast.tsx` + `ToastContext.tsx` — global toast notification system (success/error/warning/info)

- [ ] **3.2** Create `components/pay/EventHeader.tsx`:
  - Displays event title: *"Moi Collection for [GroomName] & [BrideName]"*
  - Venue and event date below in muted text
  - Violet gradient header background
  - Shows skeleton loading state when `event` is null

- [ ] **3.3** Create `components/pay/UpiQrCode.tsx`:
  - Accepts `upiId` and `amount` (number | null) props
  - Renders `<QRCodeSVG>` from `qrcode.react` with computed UPI deep link value
  - Displays the UPI ID below the QR code
  - Shows instruction text: *"Scan to pay via any UPI app"*
  - Debounce QR re-render on amount change (300 ms)

- [ ] **3.4** Create `components/pay/PaymentForm.tsx`:
  - Manages local state for `PaymentFormData` and `FormErrors`
  - All 6 form fields with proper labels, placeholders, and error display
  - On recipient radio change, updates the `UpiQrCode` amount value (lift amount to parent or use callback)
  - Submit handler: validates → normalizes → generates receipt ID → calls `writeTransaction` → on success: calls `onSuccess(transaction)` callback
  - On Firestore failure: calls `savePendingTransaction`, shows offline toast
  - Shows loading spinner on the submit button while writing

- [ ] **3.5** Create `components/pay/ReceiptModal.tsx`:
  - Receives `transaction: MoiTransaction` and `event: Event` as props
  - `receiptCardRef = useRef<HTMLDivElement>()` attached to the printable card
  - Receipt card layout per design spec (header band, grid body, oversized amount, status badge)
  - `handleDownload`: calls `toPng(receiptCardRef.current)` from `html-to-image`, triggers file download
  - `handleWhatsApp`: builds WhatsApp URL with pre-filled message, opens in new tab
  - `handleClose`: calls `onClose` prop, triggers form reset in parent
  - Error handling: if `html-to-image` throws, show error toast

- [ ] **3.6** Wire `app/pay/page.tsx`:
  - Use `useEvent()` hook for event data
  - Manage `currentTransaction: MoiTransaction | null` state
  - Show `<EventHeader>`, `<UpiQrCode>` (with live amount), `<PaymentForm>`
  - When `PaymentForm` calls `onSuccess(tx)`, set `currentTransaction = tx`
  - When `currentTransaction` is set, render `<ReceiptModal>` open
  - When `ReceiptModal` closes, set `currentTransaction = null` (form auto-resets)

- [ ] **3.7** Add `app/page.tsx` redirect to `/pay` using `redirect("/pay")` from `next/navigation`.

- [ ] **3.8** Verify:
  - Form blocks submission on empty/invalid fields with visible error messages.
  - Valid submission shows receipt modal with correct data.
  - Download button produces a PNG file.
  - WhatsApp button opens the correct pre-filled message URL.
  - Form resets after modal close.
  - QR code updates when amount changes.

### Acceptance Criteria
- Mobile viewport (375 px): form is fully usable, no horizontal overflow.
- Receipt modal displays all required fields.
- Download produces a PNG named `Receipt-MOI-XXXXXX.png`.
- WhatsApp link contains correct receipt ID and amount.
- Build passes with zero TypeScript errors.

---

## Task 4 — Ledger Page (`/ledger`)

**Goal:** Build the host-facing master ledger with live aggregate totals, A-Z sorted table, real-time Firestore updates, Fuse.js instant search, and a Quick View receipt modal.

### Subtasks

- [ ] **4.1** Create `components/ledger/LedgerHeader.tsx`:
  - Displays *"Total Moi Collected: ₹[formatted sum]"* (e.g., `₹1,45,000` using `toLocaleString("en-IN")`)
  - Displays *"Total Guests Attended: [count]"*
  - Both values update reactively from `transactions` prop
  - Prominent violet card style

- [ ] **4.2** Create `components/ledger/SearchBar.tsx`:
  - Controlled `<input>` with placeholder *"Search by Guest Name or Village/Address..."*
  - Lucide `Search` icon inside the input (left-padded)
  - Clears via Lucide `X` icon button (right side, only visible when query is non-empty)
  - Passes query value up via `onChange` callback
  - Shows result count: *"Showing [n] of [total] entries"* below the input

- [ ] **4.3** Create `components/ledger/QuickViewModal.tsx`:
  - Read-only receipt card identical in layout to `ReceiptModal` (Task 3.5)
  - No download or WhatsApp buttons
  - Close button only

- [ ] **4.4** Create `components/ledger/LedgerRow.tsx`:
  - Renders one `MoiTransaction` as a `<tr>` (table) or card (mobile)
  - Columns: Guest Name, Address, Recipient badge (color-coded), Amount (bold), Date & Time, Receipt ID + `[ View ]` button
  - `[ View ]` button triggers `onView(transaction)` callback

- [ ] **4.5** Create `components/ledger/LedgerTable.tsx`:
  - Desktop (md+): `<table>` with sticky header row
  - Mobile (<md): stacked card list
  - Empty state: *"No transactions recorded yet."* with an icon
  - Accepts `transactions: MoiTransaction[]` prop (already sorted + filtered)
  - Passes `onView` down to each `LedgerRow`

- [ ] **4.6** Wire `app/ledger/page.tsx`:
  - `useEvent()` for event data
  - `useTransactions(eventId)` for real-time sorted transaction list
  - `useSearch(transactions, query)` for filtered result list
  - Manage `searchQuery: string` and `viewingTransaction: MoiTransaction | null` state
  - Render `<LedgerHeader>`, `<SearchBar>`, `<LedgerTable>`, `<QuickViewModal>` (conditional)
  - `[ Export Master Ledger (CSV) ]` button calls `transactionsToCSV` + `downloadCSV` on the full sorted (unfiltered) list

- [ ] **4.7** Verify:
  - Transactions appear in A-Z order by guest name.
  - Typing in search box filters list in real time (fuzzy matches included).
  - Clearing search restores full sorted list.
  - Result count indicator updates correctly.
  - Quick View modal shows correct transaction details.
  - Total amount and guest count are accurate.
  - New Firestore entry appears in the ledger without page refresh.

### Acceptance Criteria
- Real-time listener correctly updates totals and table within 2 seconds of a new write.
- Search returns correct results for partial name and address matches.
- All columns display correct data.
- CSV export button produces a downloadable file (verified in Task 5).
- Build passes with zero TypeScript errors.

---

## Task 5 — CSV Export, Offline Fallback & Integration

**Goal:** Complete the CSV export feature, implement and test the offline localStorage fallback, wire the `useOfflineSync` hook into the app, and perform end-to-end integration verification of all features.

### Subtasks

- [ ] **5.1** Complete and verify `lib/csv.ts`:
  - Verify headers match spec: `Receipt ID, Guest Name, Address, Recipient, Amount (₹), Payment Method, Status, Date & Time`
  - Verify totals footer row appended at the bottom
  - Verify cells with commas/quotes are properly escaped
  - Verify the generated CSV opens correctly in Excel / Google Sheets

- [ ] **5.2** Wire CSV export in `app/ledger/page.tsx`:
  - Button label: *"Export Master Ledger (CSV)"*
  - Filename format: `Ledger-[eventDate].csv` (e.g., `Ledger-2026-10-28.csv`)
  - Operates on the full sorted transaction list (not the filtered search result)

- [ ] **5.3** Implement `useOfflineSync` hook:
  - On mount, add event listeners for `window.online` and `window.offline`
  - On `online` event: call `getPendingTransactions()`, write each to Firestore sequentially, remove on success, show sync count toast
  - On `offline` event: update `isOnline = false`, show offline banner
  - Return `{ isOnline, pendingCount }`
  - Clean up event listeners on unmount

- [ ] **5.4** Integrate offline indicators:
  - In `app/pay/page.tsx`: use `useOfflineSync()`, show `<OfflineBanner>` (a persistent top-of-page amber banner) when `!isOnline`
  - Show pending count if `pendingCount > 0`: *"[n] payment(s) waiting to sync"*

- [ ] **5.5** Create `components/ui/OfflineBanner.tsx`:
  - Amber background, Lucide `WifiOff` icon
  - Text: *"You are offline — payments are saved locally and will sync automatically when reconnected."*
  - Conditionally rendered based on `isOnline` prop

- [ ] **5.6** End-to-end integration checklist (manual verification):
  - [ ] Submit a payment on `/pay` → receipt modal appears → download PNG works → WhatsApp link correct
  - [ ] New transaction appears in `/ledger` within 2 seconds
  - [ ] Totals update correctly after new transaction
  - [ ] Search finds new transaction by partial name
  - [ ] Quick View shows correct receipt
  - [ ] CSV export contains new transaction
  - [ ] Simulate offline (DevTools → Network → Offline): submit payment → offline banner appears → transaction in localStorage
  - [ ] Re-enable network → sync toast appears → transaction appears in Firestore + ledger
  - [ ] Form validation: try submitting empty form → all error messages appear
  - [ ] Phone validation: enter 9-digit phone → error; enter 10-digit → accepted
  - [ ] Amount validation: enter 0 → error; enter negative → error; enter 1 → accepted

- [ ] **5.7** Build verification: run `npm run build` to confirm zero TypeScript errors and zero build warnings. Fix any issues found.

- [ ] **5.8** Responsive QA:
  - [ ] `/pay` at 375px mobile viewport: form scrolls correctly, QR code visible, receipt modal scrollable
  - [ ] `/ledger` at 375px: switches to card layout
  - [ ] `/ledger` at 768px: table layout visible

### Acceptance Criteria
- `npm run build` exits with code 0.
- All 6 end-to-end integration checks pass.
- Offline flow: transaction survives page refresh (in localStorage) and syncs on reconnect.
- CSV file opens correctly in Excel with all columns populated and a total row.
- No console errors in the browser during normal usage flow.
