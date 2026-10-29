# Requirements — Digital Moi Express

## Overview

Digital Moi Express digitizes the traditional South Indian wedding gift cash practice ("Moi") — replacing paper ledgers and manual receipts with an instant, mobile-friendly web application. Guests pay via UPI or cash, receive a digital receipt immediately, and every payment is automatically added to a searchable, alphabetically sorted master ledger visible to the host in real time.

---

## Functional Requirements

### FR-01 — Event Configuration
- **FR-01.1** The system shall store a single active event with fields: `groomName`, `brideName`, `eventDate`, `venue`, `upiId`, `createdAt`.
- **FR-01.2** Event data shall be loaded from Firestore on application start and cached client-side.
- **FR-01.3** If no active event is found, a friendly placeholder state shall be shown on all public routes.

### FR-02 — Public Payment Page (`/` or `/pay`)
- **FR-02.1** The page shall display the event title in the format *"Moi Collection for [GroomName] & [BrideName]"*, venue, and event date in the header.
- **FR-02.2** A dynamic UPI QR code shall be rendered using `qrcode.react` with the host's UPI ID embedded. The QR value shall update in real time as the guest enters their amount.
- **FR-02.3** The payment form shall contain:
  - Guest Full Name (required, string, min 2 chars)
  - Address / Village / City (required, string, min 2 chars)
  - Phone Number (optional, exactly 10 digits when provided)
  - Moi Amount ₹ (required, number, minimum value: 1)
  - Gift Allocated To (radio: "BRIDE" | "GROOM" | "BOTH")
  - Payment Mode (toggle/radio: "UPI" | "CASH" | "CARD")
- **FR-02.4** All string inputs shall be trimmed of leading/trailing whitespace. Guest Name shall be title-cased on save (e.g., `" suresh "` → `"Suresh"`).
- **FR-02.5** Form submission shall be blocked with inline field-level error messages if required fields are empty or invalid.
- **FR-02.6** On successful form submission the system shall:
  1. Generate a unique receipt ID in format `MOI-[6-digit-random-number]` (e.g., `MOI-883921`).
  2. Write the `moi_transaction` record to Firestore with `paymentStatus: "SUCCESS"`.
  3. Display the dual digital receipt modal immediately on screen.

### FR-03 — Dual Digital Receipt
- **FR-03.1** The receipt shall display: App logo/name, Receipt ID, timestamp (date + time), payer name, address, recipient tag, amount (bold, prominent), payment method, and status badge `VERIFIED & RECORDED`.
- **FR-03.2** A `[ Download Guest Copy ]` button shall capture the receipt card as a PNG using `html-to-image` and trigger a browser download named `Receipt-[ReceiptID].png`.
- **FR-03.3** A `[ Share via WhatsApp ]` button shall open `https://wa.me/?text=...` with a pre-filled message: *"Receipt from Digital Moi Express: Paid ₹[Amount] to [Recipient]. Receipt ID: [ReceiptID]. Event: [GroomName] & [BrideName] Wedding."*
- **FR-03.4** The host copy is the Firestore write itself (FR-02.6 step 2). No additional action is needed by the host.
- **FR-03.5** After dismissing the receipt modal, the form shall reset to blank so the next guest can enter their details.

### FR-04 — Alphabetical Master Ledger (`/ledger`)
- **FR-04.1** The ledger page shall display a live aggregate header: *"Total Moi Collected: ₹[sum]"* and *"Total Guests Attended: [count]"*.
- **FR-04.2** All `moi_transactions` for the active event shall be fetched and sorted alphabetically **A → Z** by `guestName` (case-insensitive).
- **FR-04.3** The sort shall re-run automatically whenever a new transaction arrives via the Firestore real-time listener.
- **FR-04.4** The ledger shall display each transaction in a table/card layout with columns: Guest Name, Address/Village, Recipient, Amount Paid (₹), Date & Time, Receipt ID + Quick View button.
- **FR-04.5** Clicking the Quick View button shall open a read-only receipt modal identical to FR-03.1 (without download/share actions).
- **FR-04.6** A `[ Export Master Ledger (CSV) ]` button shall generate and download a CSV file named `Ledger-[EventDate].csv` with all sorted rows including a totals footer row.

### FR-05 — Instant Search
- **FR-05.1** A search input at the top of the ledger with placeholder *"Search by Guest Name or Village/Address..."* shall filter the displayed list in real time as the user types.
- **FR-05.2** Search shall be case-insensitive, support partial matches, and use Fuse.js for fuzzy matching against `guestName` and `guestAddress` fields.
- **FR-05.3** Searching shall filter the already-sorted alphabetical list, preserving A–Z order in results.
- **FR-05.4** When the search box is cleared the full sorted list shall reappear instantly.
- **FR-05.5** A result count indicator shall update below the search box: *"Showing [n] of [total] entries"*.

### FR-06 — Offline Fallback
- **FR-06.1** If Firestore write fails (network unavailable), the transaction shall be serialized to `localStorage` under key `dme_pending_transactions`.
- **FR-06.2** A persistent toast/banner *"You are offline — payment saved locally. Will sync when reconnected."* shall be shown.
- **FR-06.3** When network connectivity is restored, all pending `localStorage` transactions shall be flushed to Firestore automatically in FIFO order.
- **FR-06.4** Once a pending transaction is successfully synced, it shall be removed from `localStorage`.
- **FR-06.5** A success toast *"[n] offline payment(s) synced successfully."* shall confirm the sync.

---

## Non-Functional Requirements

### NFR-01 — Performance
- Initial page load (LCP) shall be under 3 seconds on a 4G connection.
- Ledger search filter response shall be under 50 ms for up to 10,000 entries (client-side Fuse.js).
- QR code re-render on amount change shall be debounced at 300 ms.

### NFR-02 — Responsiveness
- `/pay` (payment page) shall be fully functional and visually correct on mobile screens (320 px – 480 px viewport width).
- `/ledger` shall be optimized for tablet/desktop (768 px+) with a responsive fallback for mobile.
- All touch targets shall be at minimum 44 × 44 px.

### NFR-03 — Accessibility
- All form fields shall have associated `<label>` elements.
- Color contrast ratios shall meet WCAG 2.1 AA (4.5:1 for normal text).
- Modal dialogs shall trap focus and close on Escape key.
- All icon-only buttons shall have `aria-label` attributes.

### NFR-04 — Security
- Firestore security rules shall allow public writes to `moi_transactions` (scoped to known `eventId`) and public reads of `events`.
- UPI ID shall never be exposed raw in client-side JavaScript beyond the QR value string.
- Phone numbers shall be stored as-entered with no server-side logging to analytics.

### NFR-05 — Data Integrity
- Receipt IDs shall be checked for uniqueness before insert (retry up to 3 times with a new random ID on collision).
- Amount field shall be validated both client-side (form validation) and shall be stored as a number type (not string) in Firestore.
- Guest names shall be normalized (trimmed + title-cased) before storage to prevent duplicates like `"suresh"` vs `"Suresh"` in the alphabetical sort.

---

## Out of Scope (v1)

- Online UPI payment processing / gateway integration (v1 records UPI as a payment mode but does not process the transaction itself — the guest pays separately via their UPI app after scanning).
- Multi-event management UI (admin panel for creating events — v1 seeds event data via a script or Firestore console).
- SMS / Email receipt delivery.
- Role-based authentication for the ledger (v1 ledger is password-free for simplicity at the event counter).
