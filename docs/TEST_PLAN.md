# Test Plan — LifeLegacy Creator

## Success Scenario (manual, end-to-end)
1. Open live URL — homepage loads within 3 s, shows ≥ 3 submission cards with names and status badges
2. Click "Start My Legacy" — `/intake` step 1 renders with name and email fields
3. Enter name "Test User", email `test@test.com`, birth year `1950` → click Next
4. Step 2: upload one `.jpg` photo → progress indicator appears, then photo thumbnail shown → click Next
5. Step 3: answer first memory prompt with ≥ 10 characters → click Next
6. Step 4: confirm screen shows name, 1 photo thumbnail, 1 memory excerpt → click "Submit My Story"
7. Redirect to `/submissions/[new-id]` — all submitted fields visible
8. Return to `/` — new card appears with status badge "Received"
9. On detail page, change status to "In Progress" → badge updates; open Supabase table `status_logs` and confirm new row exists

**Pass:** all 9 steps complete without an error screen or missing data.

## Empty States
- Delete all submissions in DB → `/` shows "No submissions yet" message, not a blank page
- `/submissions/nonexistent-id` → shows "Submission not found" message with link back to home

## Error States
- Submit intake form with name field blank → inline validation error before any DB write
- Upload a non-image file (`.pdf`) → error message "Please upload an image file"; form stays on step 2
- Simulate Supabase offline (bad URL in env) → error banner "Something went wrong — please try again"; no silent failure
- Kill `OPENAI_API_KEY` → submission still saves; AI draft row absent; no crash (Sprint 4)

## Loading States
- Throttle network to Slow 3G in DevTools → skeleton cards visible on `/` before data arrives
- Photo upload in progress → spinner shown on step 2, Next button disabled until complete

## Permission Smoke Test (Sprint 5 only)
- Log in as Client A, note submission ID
- Log in as Client B, attempt `GET /api/submissions/[Client-A-id]` → returns 0 rows or 403
- Log in as Builder → all submissions visible
