---
inclusion: auto
name: aws-guidelines
description: AWS architecture rules and patterns for Digital Moi Express — activate when writing API routes, lib/aws files, DynamoDB queries, S3 uploads, or SNS SMS code.
---

# AWS Architecture Guidelines — Digital Moi Express

## Never Do
- Never import `@aws-sdk/*` in client components, hooks, or `lib/dynamodb.ts` (client data layer).
- Never put `AWS_ACCESS_KEY_ID` or `AWS_SECRET_ACCESS_KEY` in `NEXT_PUBLIC_*` env vars.
- Never call AWS SDK directly from a React component.
- Never disable demo mode — it must always work when credentials are placeholders.

## Always Do
- All AWS SDK calls go in `lib/aws/*.ts` (server-only) or `app/api/*/route.ts`.
- Use `isMockMode()` from `lib/aws/config.ts` to guard every AWS call with a mock fallback.
- Use `DynamoDBDocumentClient` (not raw `DynamoDBClient`) for clean JSON marshalling.
- Remove undefined values: `marshallOptions: { removeUndefinedValues: true }`.
- Wrap every AWS call in try/catch — log the error, never crash the payment flow.
- Format Indian phone numbers to E.164: 10-digit → `+91XXXXXXXXXX` before SNS publish.

## DynamoDB Table Schema

### `digital_moi_transactions`
- PK: `eventId` (String) — partition key
- SK: `guestName` (String) — sort key, enables A-Z query via `ScanIndexForward: true`
- Attributes: `id`, `receiptId`, `amount`, `recipient`, `paymentMethod`, `paymentStatus`, `timestamp` (ISO string), `phoneNumber`, `guestAddress`, `s3ReceiptUrl`

### `dme-events`
- PK: `id` (String)
- Attributes: `groomName`, `brideName`, `eventDate`, `venue`, `upiId`, `createdAt`

## S3 Pattern
- Bucket: `dme-receipts`
- Key format: `receipts/{eventId}/{receiptId}-{timestamp}.png`
- Upload: direct buffer via `PutObjectCommand` from server, or pre-signed PUT URL from client
- Public URL: `https://{bucket}.s3.{region}.amazonaws.com/{key}`
- S3 upload is fire-and-forget — never block the receipt download on S3 success.

## SNS Pattern
- Direct SMS via `PublishCommand` with `PhoneNumber` (no topic).
- SMS is non-critical — always catch errors and let payment succeed regardless.
- Message template: `"Thank you {name}! Your payment of ₹{amount} has been recorded. Receipt ID: {id}."`

## API Route Pattern
```typescript
// Every route must:
// 1. Validate required fields → 400 on missing
// 2. Call isMockMode() → return mock data if true
// 3. Wrap AWS call in try/catch → 500 with error message on failure
// 4. Return 200 even when SMS fails (non-critical path)
```

## Environment Variables Required
```
AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_S3_BUCKET_NAME=dme-receipts
DYNAMODB_TABLE_NAME=digital_moi_transactions
DYNAMODB_EVENTS_TABLE=dme-events
SNS_ENABLED=true
NEXT_PUBLIC_ACTIVE_EVENT_ID=wedding-2026-10-28
```
