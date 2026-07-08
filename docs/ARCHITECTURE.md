# Architecture — LifeLegacy Creator

## Stack
| Layer | Choice |
|---|---|
| Frontend | Next.js 14 (App Router) |
| Database + Auth | Supabase (Postgres + Storage) |
| Hosting | Vercel |
| AI | OpenAI API (server-side route only) |

## What to Build Now vs Later
**Now:** Intake form → DB write → dashboard view → status update  
**Next:** Auth, per-client isolation, AI draft generation, builder notes  
**Later:** Delivery portal, payments, testimonials

## Key User Action — Step by Step
1. Visitor lands on `/` — homepage fetches submissions from Supabase, renders cards
2. Visitor clicks "Start My Legacy" → `/intake` multi-step form opens
3. Step 1: personal details written to a draft submission row
4. Step 2: photos selected → uploaded to Supabase Storage → URLs saved to `photos`
5. Step 3: memory prompts answered → saved to `memories`
6. Step 4: confirm → `submission.status` set to `'received'`
7. Server-side route calls OpenAI → response stored in `ai_drafts` (value + source + confidence + review_status)
8. Redirect to `/submissions/[id]` — client sees their submission; builder sees it on dashboard
9. Builder opens detail page → clicks status dropdown → new status persists, `status_logs` row created

## Why It Works Without AI
Every form field, photo, and memory saves directly to Postgres. The AI draft step is a background enhancement — if it fails, the submission is already saved and the app continues normally.
