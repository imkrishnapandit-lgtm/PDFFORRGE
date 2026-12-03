# PDFForge

A full-stack, all-in-one PDF platform: Next.js 15 (App Router) frontend
+ Next.js Route Handlers backend, sharing one codebase, one `npm run dev`,
one deploy. Built with TypeScript, Tailwind CSS, Zustand, TanStack Query,
React Hook Form + Zod, Prisma, and `pdf-lib`.

Originally built as a frontend-only prototype against mock adapters, then
merged with a real backend — see "How the merge works" below for what
changed and why this shape (one Next.js app, not two servers) was chosen.

## Setup

```bash
npm install                     # also runs `prisma generate` (postinstall)
cp .env.example .env            # add provider credentials; generate a private JWT_SECRET
npx prisma db push              # creates/updates prisma/dev.db (SQLite)
npm run dev                     # http://localhost:3000 — frontend AND api routes
```

For real sign-in and AI in local development, set `RESEND_API_KEY` and a
verified `EMAIL_FROM`, Google OAuth client credentials, and
`ANTHROPIC_API_KEY` in `.env`, then restart the dev server. Email OTP is
required before creating an email/password account; OTP sign-in only works
for an existing account. Google sign-in accepts Google's verified email and
can create the account on first sign-in. Mock auth is disabled so an
unregistered email cannot appear to sign in successfully.

The website works in a mobile or desktop browser. The developer API is for
other software to submit PDF jobs programmatically; ordinary visitors do not
need an API key. In local development, a phone must reach the computer's LAN
address (not its own `localhost`); a deployed HTTPS site is available from
both devices.

```bash
npm run typecheck
npm run lint
npm run test        # vitest — includes real pdf-lib operations, not mocked
npm run test:e2e    # playwright, needs `npx playwright install` first
npm run build
npm run db:studio   # browse the SQLite DB visually
```

## How the merge works

Rather than running a separate Express server (CORS, a second `npm run
dev`, cross-origin cookies to juggle), the backend lives inside this same
Next.js app as **Route Handlers** under `app/api/**/route.ts`. Same
origin as the frontend, so the session cookie just works with no CORS
config at all.

- **`lib/server/`** — server-only code (Prisma client, JWT helpers,
  storage adapter, the real `pdf-lib` operations). Every file starts with
  `import "server-only"` so Next.js throws a build error if anything here
  is ever accidentally imported into a Client Component.
- **`app/api/auth/{register,login,logout,me}/route.ts`** — bcrypt+JWT
  auth and httpOnly session cookie. Google OAuth and rate-limited email OTP
  routes are under `app/api/auth/google` and `app/api/auth/otp`.
- **`app/api/files/route.ts`** (+ `[id]/route.ts`, `[id]/download-url`,
  `[id]/raw`) — real multipart upload via the Web `FormData` API (no
  multer needed), saved to disk through `lib/server/storage.service.ts`.
- **`app/api/pdf/[tool]/route.ts`** — runs real `pdf-lib` operations
  (merge, split/extract, delete pages, rotate, watermark, page numbers,
  best-effort compress) and records a `ProcessingJob` row.
- **`prisma/schema.prisma`** — `User`, `File`, `ProcessingJob`, `ApiKey`.
  SQLite by default; change `DATABASE_URL` to a Postgres connection
  string later with no code changes elsewhere.

The frontend's `lib/api/*.ts` modules were **already** written to call
`/api/...` relative paths in their "live" branch (that was the intended
seam from the start) — the merge mostly meant *building the routes that
receive those calls*, plus two real fixes:
- `apiFetch` was force-setting `Content-Type: application/json` even for
  `FormData` uploads, which would have broken the multipart boundary —
  fixed to skip that header for `FormData` bodies.
- Real file uploads now go through `XMLHttpRequest` instead of `fetch`
  specifically to get real `progress` events (the browser `fetch` API
  still can't report upload progress) — the progress bar in the UI now
  reflects actual bytes sent in live mode, not just mock mode.

Toggle mode via `.env`:
```
NEXT_PUBLIC_API_MODE=mock   # PDF/file adapters are local mock data; auth and AI still use server routes
NEXT_PUBLIC_API_MODE=live   # real Prisma-backed PDF/file routes (default in .env.example)
```

## What's real vs. still stubbed

**Real (after required provider credentials are configured):** password and
Google sign-in, email OTP signup/sign-in, AI PDF and Student Mode. Auth
requires a local database; Google OAuth requires a Google client ID/secret;
email OTP requires Resend credentials and a sender; AI requires an Anthropic
API key.

**Real:** file upload/storage/download, merge/split/extract/delete-
pages/rotate/watermark/page-numbers/best-effort-compress, the full
upload/tool-run state machines, editor undo/redo, all UI/theming/routing.

**Still stubbed (flagged in code, not hidden):**
- **`protect-pdf` and `unlock-pdf` are now real**
  (`lib/server/qpdf.service.ts`), shelling out to the `qpdf` command-line
  tool since `pdf-lib` has no encryption support. **This needs `qpdf`
  installed on the machine running the server** — it's a system binary,
  not an npm package:
  - macOS: `brew install qpdf`
  - Ubuntu/Debian: `apt-get install qpdf`
  - Windows: https://qpdf.sourceforge.io (or via WSL)
  If it's missing, both routes return a clear 503 with install
  instructions instead of crashing. Also fixed a real bug found while
  wiring this up: the frontend's password field for these two tools was
  never actually included in the request — `ToolSettings` had no
  `"protect"` variant, so `buildSettings()` silently fell through to the
  `convert` case and dropped the password on the floor.
- OCR, PDF↔Office conversions, e-signatures, sharing links, admin
  analytics, payments — `lib/api/{ocr,sharing,api-keys,editor}.ts` are
  still mock-only (each has a `NOT_YET_IMPLEMENTED` guard so they stay
  mock regardless of `NEXT_PUBLIC_API_MODE`). Each needs its own external
  service and a matching `lib/server/*.service.ts` + `app/api/*` route,
  same pattern as `pdf.service.ts` / `ai.service.ts`.
- `lib/api/users.ts` and `lib/api/jobs.ts` **are** wired to real routes
  (`app/api/users/me` — PATCH; `app/api/jobs` + `[id]/cancel`). Settings
  persists for real, and the Dashboard Overview's "Recent files" and
  "Files processed"/"Storage used" stats read real data. "AI actions
  this month" stays illustrative — no usage-tracking backend yet.
- **AI PDF and Student Mode are now real** (`lib/server/ai.service.ts`):
  real text extraction via `pdf-parse`, real calls to Anthropic's
  Messages API. Requires `ANTHROPIC_API_KEY` in `.env` — without it, the
  routes return a clear "not configured" error (503) instead of a fake
  response. Known simplifications, flagged in the code:
  - No real token-by-token streaming — the full reply arrives in one
    call; `onToken` in `lib/api/ai.ts` fires once with the complete text.
  - No per-page source citation — the whole document's text goes into
    the model's context, so answers aren't grounded to a specific page;
    `AIMessage.sources` comes back empty.
  - Long documents are truncated to a safe context budget rather than
    chunked/embedded (`MAX_DOCUMENT_CHARS` in `ai.service.ts`).
  - Scanned/image-only PDFs return a clear error (`pdf-parse` needs a
    real text layer — that's what OCR would solve, see below).
  - New Prisma models (`AIConversation`, `AIMessage`) — run
    `npm run db:migrate` again after pulling this.
- The AI PDF page and Student Mode both upload the file for real first
  (`POST /api/files`) before starting a conversation/generating notes, so
  a real `File` row backs every request.
- `cancelJob` has a real route but there's nothing to meaningfully cancel
  yet — PDF tools run synchronously (see below), so a job is almost
  always already finished by the time cancel could be called. Becomes
  meaningful once heavy tools move to a real queue.
- PDF.js rendering in the editor canvas is still a placeholder — see the
  comment block in `features/pdf/components/PdfCanvas.tsx`.
- Heavy tools run synchronously and return once complete — fine for
  typical PDF sizes, but a real job queue (BullMQ + Redis) would be
  needed before processing very large files, so requests don't block.
- Local disk storage (`lib/server/storage.service.ts`) only persists on a
  long-lived process — swap for S3/R2 before deploying to ephemeral
  serverless platforms (e.g. Vercel functions).

## Architecture (frontend)

- **`app/`** — routes, grouped by chrome: `(site)` (navbar+footer — home,
  tool directory, pricing, every tool page), `(auth)` (centered auth
  forms), `dashboard/` and `admin/` (sidebar shell), standalone
  full-screen surfaces `editor/` and `ai/`, and `api/` (backend routes).
- **`features/pdf/`** — the reusable tool-page system: `FileDropzone`,
  `FileList`, `ToolLayout`, `ProcessingState`/`SuccessState`/`ErrorState`,
  `PageOrganizer`, `SignatureCapture`, `FormFields`, `ShareModal`, plus
  `useFileUpload`/`useToolRun` hooks driving the upload → configure →
  process → result flow every tool page uses.
- **`stores/`** — `editor-store.ts` (pages, objects, undo/redo, zoom) and
  `auth-store.ts` (persisted client-side user state; hydrated from the
  real session via `components/auth-hydrator.tsx` in live mode).
- **`types/`** / **`schemas/`** — shared domain types (no `any`) and Zod
  validation schemas.

`merge-pdf`, `compress-pdf`, `pdf-to-jpg`, and `sign-pdf` are bespoke tool
pages; every other tool is served by the catch-all
`app/(site)/[tool]/page.tsx` → `GenericToolClient` using the same
components. Copy `app/(site)/merge-pdf/` as a template to give any tool
its own bespoke page — Next.js resolves the static folder over the
dynamic route automatically.

## Known gaps for a full production build

- `admin` and `dashboard` still read some mock/in-memory data (e.g. usage
  stats) — wire remaining `DataTable`s to real paginated endpoints.
- No rate limiting on auth/upload routes yet.
- No automated migration-on-deploy step — run `npx prisma migrate deploy`
  in your deploy pipeline.
