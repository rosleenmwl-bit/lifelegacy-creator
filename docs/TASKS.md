# Tasks — LifeLegacy Creator

## Sprint 1 — Database + Demo Shell
**Goal:** Live URL shows real submission data; no login required.
- [ ] Apply migration SQL to Supabase (all tables + seed rows)
- [ ] Scaffold Next.js project, connect Supabase client
- [ ] `/` homepage: fetch submissions, render cards (name, status badge, product type)
- [ ] Loading skeleton, empty state ("No submissions yet"), error banner
- [ ] `/submissions/[id]` detail page: render all fields, photos, memories
- [ ] Confirm seed data visible on live Vercel deploy

**Definition of Done:** Opening the Vercel URL shows 3 submission cards with real fields from the DB. Clicking one opens its detail page. No login prompt appears.

---

## Sprint 2 — Core Engine: Intake Form ✦ v1 functional milestone
**Goal:** A visitor can submit their legacy project; it appears on the dashboard.
- [ ] `/intake` multi-step form (Details → Photos → Memories → Confirm)
- [ ] Step 1 writes a draft `submission` row on "Next"
- [ ] Step 2: photo file picker → Supabase Storage upload → `photos` row saved
- [ ] Step 3: 3 pre-set memory prompts → `memories` rows saved on answer
- [ ] Step 4: confirm screen → `submission.status` = 'received'
- [ ] On success: redirect to `/submissions/[id]`; submission visible on `/`
- [ ] On API error: inline error message, form stays filled
- [ ] Builder status dropdown on detail page: updates DB + writes `status_logs` row
- [ ] UI reflects new status instantly (optimistic update + server confirm)

**Definition of Done:** Visitor fills form, uploads 1 photo, answers 1 memory, submits → sees their card on homepage with status "Received." Builder changes status to "In Progress" → badge updates, status_logs row exists in DB.

---

## Sprint 3 — Polish + Portfolio Readiness
**Goal:** The app makes a strong first impression in 30 seconds.
- [ ] Responsive layout (mobile + desktop)
- [ ] All five UI states verified on every screen (loading / empty / partial / error / ready)
- [ ] Hero section on homepage: 2-sentence explanation of what the service does
- [ ] Consistent typography, spacing, status badge colours
- [ ] Deploy to Vercel production domain
- [ ] README with live URL + 3-sentence case study blurb

**Definition of Done:** App passes visual review on iPhone-sized viewport. Every screen has a non-blank loading and empty state. Live URL is shareable.

---

## Sprint 4 — AI Summary Layer
**Goal:** AI drafts album title + memory summary; builder reviews before use.
- [ ] `/api/generate-draft` server route: calls OpenAI with name + memories
- [ ] Stores result in `ai_drafts` (generated_value, source, confidence, review_status)
- [ ] If OpenAI call fails, submission still saves — error logged, no crash
- [ ] Builder detail page shows AI draft with Approve / Reject buttons
- [ ] Approve → `review_status = 'approved'`, `reviewed_at` set; draft shown on card
- [ ] Unreviewed drafts show amber badge; approved show green

**Definition of Done:** Submit a new intake → `ai_drafts` row exists in DB with `review_status = 'unreviewed'`. Builder approves it → badge turns green, `reviewed_at` populated. Killing the OpenAI key → submission saves anyway.

---

## Sprint 5 — Lock It Down
**Goal:** Real client data is owner-scoped; builder has admin access.
- [ ] Enable Supabase Auth (magic link)
- [ ] Intake form sets `user_id = auth.uid()` on submission create
- [ ] Replace all v1 permissive RLS policies with `auth.uid() = user_id`
- [ ] Builder admin: Supabase custom claim `role = 'builder'`; policy allows builder to read all rows
- [ ] Unauthenticated visitors see demo/seed submissions only (public flag or separate seed table)
- [ ] Cross-account read test: logged-in client cannot fetch another client's submission
- [ ] Remove all v1 permissive policies; confirm no data leaks

**Definition of Done:** Two test accounts created. Account A cannot retrieve Account B's submission via direct URL or API call. Builder account sees all submissions.

---

## Gantt (sprint → deliverable)
```
Week 1: Sprint 1 (DB + shell) → Sprint 2 (intake form, v1 functional)
Week 2: Sprint 3 (polish) → Sprint 4 (AI drafts)
Week 3: Sprint 5 (auth + lock-down) — before any real client data
```
