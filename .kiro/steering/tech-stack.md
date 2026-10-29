# Steering Guidelines for Digital Moi Express

## Framework & Language
- **Framework:** Next.js 15 (App Router) with TypeScript strict mode & Tailwind CSS v3.
- **UI & Icons:** Shadcn UI patterns, Lucide React icons.
- **Code Standards:** 100% strict TypeScript types, modular components, clean error boundaries, accessible UI (WCAG 2.1 AA).

## AWS Services (Primary Backend)
- **SDK Version:** AWS SDK v3 — `@aws-sdk/client-s3`, `@aws-sdk/client-dynamodb`, `@aws-sdk/lib-dynamodb`, `@aws-sdk/client-sns`, `@aws-sdk/s3-request-presigner`.
- **Database:** Amazon DynamoDB via `DynamoDBDocumentClient` — table `digital_moi_transactions` (PK: `eventId`, SK: `guestName`).
- **Storage:** Amazon S3 bucket `dme-receipts` — receipt PNG images with pre-signed upload URLs.
- **SMS Gateway:** Amazon SNS — automated receipt SMS to guest phone numbers in E.164 format (+91 prefix for India).
- **Hosting:** AWS Amplify — `amplify.yml` pipeline for Next.js App Router SSR deployment.
- **Environment:** All AWS credentials loaded from `.env.local` via `process.env`. Never expose `AWS_ACCESS_KEY_ID` or `AWS_SECRET_ACCESS_KEY` to the browser. Only `NEXT_PUBLIC_*` vars go to client.
- **Server boundary:** All `@aws-sdk/*` imports are strictly confined to `lib/aws/*.ts` and `app/api/*/route.ts`. Never import AWS SDK in client components or hooks.

## Data Layer Pattern
- Client components call `/api/*` Next.js route handlers via `fetch` (see `lib/dynamodb.ts`).
- Server route handlers use `lib/aws/dynamodb.ts`, `lib/aws/s3.ts`, `lib/aws/sns.ts`.
- Demo mode: when `AWS_ACCESS_KEY_ID === "your-access-key-id"`, all AWS calls return in-memory mock data from `lib/mockData.ts` — no real AWS calls.

## QR & Receipt
- **QR Code:** `qrcode.react` (`QRCodeSVG`) — UPI deep link format `upi://pay?pa=...`.
- **Receipt Image:** `html-to-image` (toPng) — PNG capture, S3 upload (fire-and-forget), browser download.

## Search
- **Fuzzy Search:** Fuse.js client-side — keys: guestName (weight 0.7), guestAddress (weight 0.3), threshold 0.35.

## Offline Fallback
- Failed Firestore/API writes → `localStorage` queue via `lib/offline.ts`.
- `useOfflineSync` hook auto-syncs on network restore.

## Dashboards
- `/bride` — Bride's Collection Hub (rose/pink theme) — filters `recipient === "BRIDE" || "BOTH"`.
- `/groom` — Groom's Collection Hub (blue/indigo theme) — filters `recipient === "GROOM" || "BOTH"`.
- `/ledger` — Master ledger with All / Bride Only / Groom Only tab filter.
- `BOTH` transactions count at **full amount** toward both bride and groom totals (no split).

## Key File Locations
- Types: `types/index.ts`
- AWS clients: `lib/aws/config.ts`
- Client data layer: `lib/dynamodb.ts`
- API routes: `app/api/transactions/`, `app/api/events/`, `app/api/upload-receipt/`, `app/api/send-sms/`
- Dashboard utils: `lib/dashboardUtils.ts`
- Hooks: `hooks/useEvent.ts`, `hooks/useTransactions.ts`, `hooks/useSearch.ts`, `hooks/useDashboard.ts`, `hooks/useOfflineSync.ts`
