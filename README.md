# LifeLegacy Creator

Live URL: https://lifelegacy-creator.vercel.app

LifeLegacy Creator is a working legacy album and video intake app built with Next.js, Supabase, and Vercel. Visitors can submit project details, attach a photo, answer memory prompts, and land on a real submission detail page. Builders can review every submission, advance its status, inspect AI draft copy, and keep an audit trail of status changes.

## Case Study

The goal was to turn a portfolio demo into a real intake system instead of an auth shell or empty dashboard. The app now opens with seeded Supabase submissions, supports a guided multi-step intake, saves photos and memories, and reflects new work on the dashboard immediately. It also includes graceful AI draft generation and builder review controls so the product still works when OpenAI is unavailable.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 App Router |
| Language | TypeScript |
| Database | Supabase Postgres |
| Storage | Supabase Storage bucket `legacy-photos` |
| AI | OpenAI-compatible server route with rule-based fallback |
| Deploy | Vercel |

## Local Run

```bash
pnpm install
vercel env pull .env.local
pnpm build
pnpm dev
```

## Verification

- Homepage loads seeded submissions from Supabase with no login prompt.
- `/intake` creates a submission, saves a photo record and memory rows, and redirects to detail.
- `/submissions/[id]` shows details, photos, memories, AI drafts, status, and audit log.
- Builder status updates persist and write `status_logs`.
