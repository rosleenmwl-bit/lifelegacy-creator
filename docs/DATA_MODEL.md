# Data Model — LifeLegacy Creator

## submissions
| Field | Type | Notes |
|---|---|---|
| id | uuid PK | gen_random_uuid() |
| user_id | uuid nullable | owner-scoping at lock-down |
| full_name | text | required |
| email | text | optional in v1 |
| birth_year | int | optional |
| location | text | optional |
| product_type | text | 'album' or 'video' |
| status | text | received / in_progress / ready |
| created_at | timestamptz | default now() |

## photos
| Field | Type | Notes |
|---|---|---|
| id | uuid PK | |
| user_id | uuid nullable | |
| submission_id | uuid FK → submissions | cascade delete |
| storage_url | text | Supabase Storage path |
| caption | text | optional |
| decade | text | e.g. '1970s' |
| created_at | timestamptz | |

## memories
| Field | Type | Notes |
|---|---|---|
| id | uuid PK | |
| user_id | uuid nullable | |
| submission_id | uuid FK → submissions | cascade delete |
| prompt | text | the question shown |
| response | text | client's answer |
| created_at | timestamptz | |

## ai_drafts *(AI-generated fields)*
| Field | Type | Notes |
|---|---|---|
| id | uuid PK | |
| user_id | uuid nullable | |
| submission_id | uuid FK → submissions | cascade delete |
| field_name | text | e.g. 'album_title', 'memory_summary' |
| generated_value | text | **AI output** |
| source | text | 'openai/gpt-4o' |
| confidence | numeric | 0.0 – 1.0 |
| review_status | text | unreviewed / approved / rejected |
| reviewed_at | timestamptz | nullable |
| created_at | timestamptz | |

## status_logs
| Field | Type | Notes |
|---|---|---|
| id | uuid PK | |
| user_id | uuid nullable | |
| submission_id | uuid FK → submissions | cascade delete |
| old_status | text | nullable on first entry |
| new_status | text | |
| changed_by | text | 'builder' or user id later |
| created_at | timestamptz | |

## RLS
All tables: permissive v1 policies (select/all using true). Replaced with `auth.uid() = user_id` at Sprint 5.
