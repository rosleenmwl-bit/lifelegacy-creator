# Agentic Layer — LifeLegacy Creator

## Risk Levels & Actions

### Low — Auto (no approval needed)
| Action | Trigger | Tool |
|---|---|---|
| Generate album title draft | Submission created | `openai_chat_complete` |
| Generate memory summary draft | Submission created | `openai_chat_complete` |
| Score submission completeness | Any field saved | internal rule fn |

All outputs stored with `review_status = 'unreviewed'` — builder sees them before they surface anywhere client-facing.

### Medium — Builder approves before use *(Sprint 4+)*
| Action | Trigger | Tool |
|---|---|---|
| Promote AI draft to visible title | Builder clicks Approve | `supabase_update` |
| Update submission status | Builder clicks status button | `supabase_update` + `supabase_insert` (log) |

### High — Always requires explicit builder action
| Action | Why |
|---|---|
| Send status email to client | Sends external message — Sprint 5+ |
| Share finished album link | Delivers final product |

### Critical — Human only
| Action | Why |
|---|---|
| Delete a submission | Data loss risk — no agent, no button in v1 |
| Process or refund payment | Financial action — out of v1 scope |

## Audit Log Fields (status_logs)
`submission_id`, `old_status`, `new_status`, `changed_by`, `created_at`

## Named Tools Only
`openai_chat_complete`, `supabase_update`, `supabase_insert`, `supabase_storage_upload` — no raw exec or wildcard send.
