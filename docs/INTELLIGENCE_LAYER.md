# Intelligence Layer — LifeLegacy Creator

## Messy Inputs
- Free-text memory answers (varying length, informal tone)
- Photo captions typed by non-writers
- Incomplete fields (birth year missing, location vague)

## What Gets Auto-Structured (v1 → next)
**v1 (rule-based, no AI):**
- `product_type` derived from a radio button — stored clean
- `status` transitions validated server-side (can only move forward)
- Photo decade inferred from upload order if not set

**Next (AI-assisted, Sprint 4):**
On submission create, send memories + name to OpenAI and store:
```json
{
  "field_name": "album_title",
  "generated_value": "A Life of Quiet Courage: The Eleanor Voss Story",
  "source": "openai/gpt-4o",
  "confidence": 0.87,
  "review_status": "unreviewed"
}
```
Second call generates a `memory_summary` (2–3 sentence narrative).

## Scoring Rules (rule-based first)
| Signal | Score impact |
|---|---|
| 3+ memories answered | +20 |
| 5+ photos uploaded | +20 |
| Email provided | +10 |
| Birth year provided | +10 |
| Score ≥ 50 | Flagged "Well-documented" in builder dashboard |

## What Gets Ranked
- Submissions sorted by completeness score descending on builder dashboard
- AI drafts flagged 'unreviewed' bubble to top of review queue

## Later
- Auto-tag photos by decade using vision model
- Suggest additional memory prompts based on gaps in coverage
