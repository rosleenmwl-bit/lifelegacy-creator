"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { statusLabels, statusOrder } from "@/lib/format";
import type { SubmissionStatus } from "@/lib/types";

export function StatusControl({ id, status }: { id: string; status: SubmissionStatus }) {
  const router = useRouter();
  const [current, setCurrent] = useState(status);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  async function updateStatus(nextStatus: SubmissionStatus) {
    setError("");
    const previous = current;
    setCurrent(nextStatus);

    const response = await fetch(`/api/submissions/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      setCurrent(previous);
      setError(body?.error ?? "Status could not be updated.");
      return;
    }

    startTransition(() => router.refresh());
  }

  return (
    <div>
      <label htmlFor="status" className="eyebrow">Builder Status</label>
      <select
        id="status"
        className="status-select"
        value={current}
        disabled={isPending}
        onChange={(event) => updateStatus(event.target.value as SubmissionStatus)}
      >
        {statusOrder.filter((item) => item !== "draft").map((item) => (
          <option value={item} key={item}>{statusLabels[item]}</option>
        ))}
      </select>
      {error ? <p className="state error">{error}</p> : null}
    </div>
  );
}
