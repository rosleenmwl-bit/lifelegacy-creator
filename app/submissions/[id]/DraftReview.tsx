"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { AiDraft } from "@/lib/types";

export function DraftReview({ draft }: { draft: AiDraft }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  async function review(review_status: "approved" | "rejected") {
    setError("");
    const response = await fetch(`/api/ai-drafts/${draft.id}/review`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ review_status }),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      setError(body?.error ?? "Draft review could not be saved.");
      return;
    }

    startTransition(() => router.refresh());
  }

  if (draft.review_status !== "unreviewed") {
    return null;
  }

  return (
    <div className="actions">
      <button className="button primary compact" disabled={isPending} onClick={() => review("approved")}>
        Approve
      </button>
      <button className="button secondary compact" disabled={isPending} onClick={() => review("rejected")}>
        Reject
      </button>
      {error ? <p className="state error">{error}</p> : null}
    </div>
  );
}
