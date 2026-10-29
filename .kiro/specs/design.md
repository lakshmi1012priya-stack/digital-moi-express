# Technical Design — Digital Moi Express

## 1. Technology Stack

| Layer | Choice | Rationale |
|---|---|---|
| Framework | Next.js 14 (App Router) | SSR/SSG flexibility, file-based routing, React Server Components |
| Language | TypeScript (strict mode) | Type safety across all data models and components |
| Styling | Tailwind CSS v3 | Utility-first, mobile-first, zero runtime CSS |
| UI Patterns | Shadcn UI component patterns (manual, no CLI dependency) | Accessible, unstyled primitives |
| Icons | Lucide React | Tree-shakeable, consistent icon set |
| Database | Firebase Firestore | Real-time listeners, offline persistence SDK, serverless |
| QR Code | qrcode.react | React-native QR rendering with dynamic value prop |
| Receipt Image | html-to-image | DOM-to-PNG capture without canvas hacks |
| Fuzzy Search | Fuse.js | Client-side, zero-latency fuzzy search |
| PDF/CSV | Custom CSV serializer (no library needed) | Lightweight, no bundle bloat |

---

## 2. Project File Structure

```
digital_moi_express/
├── app/
│   ├── layout.tsx                  # Root layout (fonts, global providers)
│   ├── page.tsx                    # Redirects / to /pay
│   ├── pay/
│   │   └── page.tsx                # Public payment page
│   └── ledger/
│       └── page.tsx                # Host master ledger page
├── components/
│   ├── ui/                         # Primitive UI components (Button, Input, Badge, Modal, Toast)
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Badge.tsx
│   │   ├── Modal.tsx
│   │   └── Toast.tsx
│   ├── pay/
│   │   ├── EventHeader.tsx         # Event title / venue / date banner
│   │   ├── UpiQrCode.tsx           # Dynamic QR code display
│   │   ├── PaymentForm.tsx         # Main form with validation
│   │   └── ReceiptModal.tsx        # Dual receipt display + download/share
│   └── ledger/
│       ├── LedgerHeader.tsx        # Totals aggregate banner
│       ├── SearchBar.tsx           # Fuse.js-powered search input
│       ├── LedgerTable.tsx         # Sortable A-Z transaction table
│       ├── LedgerRow.tsx           # Individual row component
│       └── QuickViewModal.tsx      # Read-only receipt modal
├── lib/
│   ├── firebase.ts                 # Firebase app init + Firestore export
│   ├── firestore.ts                # All Firestore read/write helpers
│   ├── receipt.ts                  # Receipt ID generator + normalization utils
│   ├── offline.ts                  # localStorage cache + sync logic
│   ├── csv.ts                      # CSV serializer for ledger export
│   └── validations.ts              # Zod schemas / manual validators
├── hooks/
│   ├── useEvent.ts                 # Hook: fetch + cache active event
│   ├── useTransactions.ts          # Hook: real-time Firestore listener for transactions
│   ├── useSearch.ts                # Hook: Fuse.js search over transaction list
│   └── useOfflineSync.ts           # Hook: online/offline detection + sync trigger
├── types/
│   └── index.ts                    # All TypeScript interfaces and enums
├── public/
│   └── logo.svg                    # App logo
├── .env.local                      # Firebase credentials (gitignored)
├── next.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

---

## 3. TypeScript Data Models

```typescript
// types/index.ts

export interface Event {
  id: string;
  groomName: string;
  brideName: string;
  eventDate: string;          // ISO date string "YYYY-MM-DD"
  venue: string;
  upiId: string;              // e.g. "host@upi"
  createdAt: Date;
}

export type PaymentMethod = "UPI" | "CASH" | "CARD";
export type PaymentStatus = "SUCCESS" | "PENDING";
export type Recipient = "GROOM" | "BRIDE" | "BOTH";

export interface MoiTransaction {
  id: string;                 // Receipt ID e.g. "MOI-883921"
  eventId: string;
  guestName: string;          // Normalized: trimmed + title-cased
  guestAddress: string;       // Trimmed
  phoneNumber?: string;       // Optional, 10-digit string
  amount: number;             // Positive integer or decimal
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  timestamp: Date;
  recipient: Recipient;
}

// Form state (client-side only, pre-submission)
export interface PaymentFormData {
  guestName: string;
  guestAddress: string;
  phoneNumber: string;
  amount: string;             // String in form, converted to number on submit
  recipient: Recipient;
  paymentMethod: PaymentMethod;
}

export interface FormErrors {
  guestName?: string;
  guestAddress?: string;
  phoneNumber?: string;
  amount?: string;
}
```

---

## 4. Component Architecture

### 4.1 `/pay` Page Data Flow

```
app/pay/page.tsx
  └── useEvent() → loads Event from Firestore
  └── EventHeader  ← Event props
  └── UpiQrCode    ← upiId + amountValue (live)
  └── PaymentForm
        ├── Local state: PaymentFormData + FormErrors
        ├── On submit: validate → normalize → generateReceiptId → writeToFirestore
        │                                                          └── fallback: writeToLocalStorage
        └── On success: opens ReceiptModal
              ├── ref={receiptCardRef} → html-to-image capture
              ├── [ Download ] → toPng(receiptCardRef) → downloadFile()
              └── [ WhatsApp ] → window.open(wa.me link)
```

### 4.2 `/ledger` Page Data Flow

```
app/ledger/page.tsx
  └── useEvent() → loads Event
  └── useTransactions(eventId) → real-time Firestore snapshot → sorted A-Z
  └── LedgerHeader  ← totalAmount, totalGuests
  └── SearchBar     ← query state (lifted to page)
  └── useSearch(transactions, query) → filtered list (Fuse.js)
  └── LedgerTable   ← filteredTransactions
        └── LedgerRow × n
              └── [ Quick View ] → opens QuickViewModal
  └── [ Export CSV ] → csv.ts serializer → downloadFile()
```

---

## 5. Firestore Data Model & Queries

### Collection: `events`
- Document ID = event ID (e.g., `wedding-2026-10-28`)
- Read: `getDoc(doc(db, "events", eventId))` — called once on mount, cached in React state.

### Collection: `moi_transactions`
- Document ID = receipt ID (e.g., `MOI-883921`)
- Fields: as per `MoiTransaction` interface above.
- **Real-time query for ledger:**
  ```typescript
  query(
    collection(db, "moi_transactions"),
    where("eventId", "==", activeEventId),
    orderBy("guestName", "asc")   // Firestore-side sort for initial load
  )
  ```
- **Write on payment:**
  ```typescript
  setDoc(doc(db, "moi_transactions", receiptId), transactionData)
  ```

### Firestore Security Rules (firestore.rules)
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /events/{eventId} {
      allow read: if true;
      allow write: if false;   // Only via Firebase console / admin SDK
    }
    match /moi_transactions/{txId} {
      allow read: if true;
      allow create: if
        request.resource.data.amount is number &&
        request.resource.data.amount > 0 &&
        request.resource.data.guestName is string &&
        request.resource.data.guestName.size() >= 2 &&
        request.resource.data.eventId == "<ACTIVE_EVENT_ID>";
      allow update, delete: if false;
    }
  }
}
```

---

## 6. Receipt ID Generation

```typescript
// lib/receipt.ts

export function generateReceiptId(): string {
  const digits = Math.floor(100000 + Math.random() * 900000); // 6-digit
  return `MOI-${digits}`;
}

export function toTitleCase(str: string): string {
  return str
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function normalizeGuestName(name: string): string {
  return toTitleCase(name);
}
```

Receipt ID uniqueness: before writing to Firestore, check `getDoc(doc(db, "moi_transactions", receiptId))`. If it exists, regenerate. Retry up to 3 times; if all collide (astronomically unlikely), append a timestamp suffix.

---

## 7. Offline Fallback Strategy

```typescript
// lib/offline.ts

const STORAGE_KEY = "dme_pending_transactions";

export function savePendingTransaction(tx: MoiTransaction): void {
  const pending = getPendingTransactions();
  pending.push(tx);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(pending));
}

export function getPendingTransactions(): MoiTransaction[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function removePendingTransaction(id: string): void {
  const pending = getPendingTransactions().filter((t) => t.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(pending));
}
```

The `useOfflineSync` hook listens to `window` `online`/`offline` events. On `online`, it iterates `getPendingTransactions()`, writes each to Firestore in sequence, removes on success, and shows a toast with the sync count.

---

## 8. CSV Export

```typescript
// lib/csv.ts

export function transactionsToCSV(transactions: MoiTransaction[]): string {
  const headers = [
    "Receipt ID", "Guest Name", "Address", "Recipient",
    "Amount (₹)", "Payment Method", "Status", "Date & Time"
  ];
  const rows = transactions.map((t) => [
    t.id, t.guestName, t.guestAddress, t.recipient,
    t.amount.toString(), t.paymentMethod, t.paymentStatus,
    new Date(t.timestamp).toLocaleString("en-IN")
  ]);
  const total = transactions.reduce((s, t) => s + t.amount, 0);
  rows.push(["TOTAL", "", "", "", total.toString(), "", "", ""]);

  return [headers, ...rows]
    .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","))
    .join("\n");
}

export function downloadCSV(content: string, filename: string): void {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
```

---

## 9. UPI QR Code Value Format

The QR code value follows the standard UPI deep link format:

```
upi://pay?pa=<upiId>&pn=<encodedEventTitle>&am=<amount>&cu=INR&tn=<encodedNote>
```

Example:
```
upi://pay?pa=host@upi&pn=Suresh%20%26%20Priya%20Wedding&am=1000&cu=INR&tn=Moi%20Gift
```

When `amount` is empty or 0, the `am` parameter is omitted so the payer can enter it manually in their UPI app.

---

## 10. Fuse.js Search Configuration

```typescript
// hooks/useSearch.ts

import Fuse from "fuse.js";

const fuseOptions = {
  keys: [
    { name: "guestName", weight: 0.7 },
    { name: "guestAddress", weight: 0.3 }
  ],
  threshold: 0.35,    // 0 = exact match, 1 = match anything
  ignoreLocation: true,
  includeScore: false,
  minMatchCharLength: 2
};
```

Result list maintains A–Z sort order post-filter: after Fuse.js returns matches, sort results by `guestName` ascending before rendering.

---

## 11. Responsive Layout Breakpoints

| Breakpoint | Page | Layout Change |
|---|---|---|
| < 480 px (mobile) | `/pay` | Single column, full-width form, QR above form |
| 480 – 768 px (tablet-portrait) | `/pay` | QR + form side-by-side |
| < 768 px (mobile) | `/ledger` | Card view instead of table, stacked fields |
| ≥ 768 px (tablet+) | `/ledger` | Full data table with all columns |
| ≥ 1024 px (desktop) | Both | Max-width container, centered |

---

## 12. Visual Design System

### Color Palette
- **Primary:** `#7C3AED` (Violet-700) — brand identity
- **Primary Dark:** `#5B21B6` (Violet-900) — buttons, accents
- **Success:** `#059669` (Emerald-600) — status badge, confirmed
- **Warning:** `#D97706` (Amber-600) — pending states
- **Background:** `#F5F3FF` (Violet-50) — page background
- **Surface:** `#FFFFFF` — cards, modals
- **Text Primary:** `#1E1B4B` (Violet-950)
- **Text Secondary:** `#6B7280` (Gray-500)

### Typography
- Font: `Inter` (Google Fonts via Next.js `next/font`)
- Receipt amount: `text-4xl font-black` (48 px bold)
- Section headings: `text-2xl font-bold`
- Table headers: `text-sm font-semibold uppercase tracking-wide`

### Receipt Card Design
- White card, subtle violet border, drop shadow
- Top: Violet header band with App logo + name
- Body: Grid layout of label/value pairs
- Amount: Centered, oversized, violet color
- Status badge: Green pill badge `VERIFIED & RECORDED`
- Footer: Event name in muted text

---

## 13. Error Handling Strategy

| Scenario | Handling |
|---|---|
| Firestore write fails (online) | Show error toast, keep form filled, offer retry |
| Firestore write fails (offline) | Save to localStorage, show offline banner |
| Receipt ID collision | Auto-regenerate, transparent to user |
| html-to-image capture fails | Show error toast, offer retry |
| Fuse.js search on empty list | Show "No transactions yet" empty state |
| Invalid form submission | Inline field-level error messages, no toast |
| Event not found in Firestore | Show "Event not configured" placeholder with contact info |
| localStorage unavailable (private/incognito) | Graceful degradation: show warning, disable offline save |
