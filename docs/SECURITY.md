# Security — LifeLegacy Creator

## Secrets
- `OPENAI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` live only in Vercel environment variables — never in client bundle or `.env` committed to git
- All AI calls run through a Next.js `/api/` server route — the browser never touches the OpenAI API directly
- Supabase anon key is safe to expose; service role key is server-only

## Permissions (v1 → lock-down)
- **v1:** Permissive RLS policies — all rows readable and writable without auth. Intentional for demo; no real client data yet.
- **Sprint 5 (lock-down):** Replace with `auth.uid() = user_id` owner policies. Builder gets an admin role via Supabase custom claim.
- RLS is enforced at the database level — a bug in app code cannot bypass it once policies are scoped.

## Approved Tools Rule
Only named server functions call external services. No component may import or call `openai` or `supabase-admin` directly — all go through `/api/` routes.

## Audit Principle
Every status change writes a `status_logs` row (who, what, when). AI draft approvals set `reviewed_at`. No meaningful state change is silent.

## Before Real Client Data Goes In
- Complete Sprint 5 lock-down
- Confirm RLS policies tested (attempt cross-user read returns 0 rows)
- Remove all permissive v1 policies
- Verify no secrets in git history
