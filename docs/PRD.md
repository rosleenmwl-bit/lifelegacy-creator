# Product Requirements — LifeLegacy Creator

## Problem
Prospective clients need to see that the builder can ship a real, polished web app with AI — not just mockups. The builder needs a live, demoable tool that also serves as a functional intake system for Legacy Album and video projects.

## Target Users
- **Builder** — manages submissions, updates statuses, reviews AI drafts
- **Client (demo visitor)** — submits photos, memories, and personal details via the intake form

## Core Objects
| Object | What it represents |
|---|---|
| `submission` | One client's legacy project request |
| `photo` | An uploaded image tied to a submission |
| `memory` | A prompted story/answer tied to a submission |
| `ai_draft` | AI-generated album title or summary, pending builder review |
| `status_log` | Audit trail of every status change on a submission |

## MVP Must-Haves
- [ ] Homepage shows all submissions (seeded demo data) without requiring login
- [ ] Client can complete a multi-step intake form and submit it
- [ ] Photos upload to storage; memories save as text entries
- [ ] New submission appears on the dashboard immediately after submit
- [ ] Builder can advance submission status (Received → In Progress → Ready)
- [ ] Status change persists to DB and updates UI
- [ ] All screens handle loading, empty, error, and ready states

## Non-Goals (v1)
- No payments, no delivery portal, no testimonials
- No per-client login or data isolation (Sprint 5)
- No email notifications
- No multi-builder team access

## Definition of Done
A first-time visitor opens the live URL, sees three real-looking submissions, clicks "Start My Legacy," fills in the multi-step form with a name, one photo, and one memory, submits it, and sees their submission appear on the dashboard with status "Received" — all without creating an account.
