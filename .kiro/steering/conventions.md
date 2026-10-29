---
inclusion: always
---

# Project Conventions — Digital Moi Express

## Naming
- Components: PascalCase (`PaymentForm.tsx`)
- Hooks: camelCase prefixed with `use` (`useTransactions.ts`)
- Lib utilities: camelCase (`dashboardUtils.ts`)
- API routes: Next.js App Router convention (`app/api/[route]/route.ts`)

## Import Aliases
- Always use `@/*` alias (maps to project root via `tsconfig.json` paths).
- Example: `import { MoiTransaction } from "@/types"` not `../../types`

## TypeScript Rules
- No `any` types — ever.
- All function parameters and return values must be explicitly typed.
- Use union types for constrained values: `"BRIDE" | "GROOM" | "BOTH"` not `string`.
- Mark optional fields with `?` not `| undefined`.

## Component Rules
- All client components must have `"use client"` directive at the top.
- Server-only files (`lib/aws/*.ts`) must never have `"use client"`.
- Every form input must have an associated `<label>`.
- Icon-only buttons must have `aria-label`.

## Error Handling
- API routes: always return JSON `{ error: string }` on failure, never throw unhandled.
- Hooks: expose `error: string | null` state alongside data and loading.
- AWS calls: wrap in try/catch, log with `console.error("[ServiceName]", err)`, fall back gracefully.
- Payment flow: SMS and S3 upload failures must never block or crash the payment submission.

## Tailwind CSS
- Mobile-first: write base styles for mobile, add `md:` / `lg:` for larger screens.
- Color palette:
  - Brand: `violet-600`, `violet-700`
  - Bride: `rose-500`, `pink-500`
  - Groom: `blue-600`, `indigo-600`
  - Success: `emerald-600`
  - Warning: `amber-600`

## Git Commit Format
- `feat:` new features
- `fix:` bug fixes
- `chore:` config/tooling changes
- `refactor:` code restructure without behaviour change
