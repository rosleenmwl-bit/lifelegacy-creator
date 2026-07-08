import type { AiDraft, Memory, Photo, Submission, SubmissionStatus } from "./types";

export const statusLabels: Record<SubmissionStatus, string> = {
  draft: "Draft",
  received: "Received",
  in_progress: "In Progress",
  ready: "Ready",
};

export const statusOrder: SubmissionStatus[] = ["draft", "received", "in_progress", "ready"];

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

export function statusClass(status: SubmissionStatus) {
  return {
    draft: "badge badge-draft",
    received: "badge badge-received",
    in_progress: "badge badge-progress",
    ready: "badge badge-ready",
  }[status];
}

export function productLabel(value: Submission["product_type"]) {
  return value === "video" ? "Legacy Video" : "Legacy Album";
}

export function approvedTitle(drafts: AiDraft[]) {
  return drafts.find((draft) => draft.field_name === "album_title" && draft.review_status === "approved");
}

export function completenessScore(submission: Pick<Submission, "email" | "birth_year"> & {
  photos: Photo[];
  memories: Memory[];
}) {
  let score = 0;
  if (submission.memories.length >= 3) score += 20;
  if (submission.photos.length >= 5) score += 20;
  if (submission.email) score += 10;
  if (submission.birth_year) score += 10;
  return score;
}
