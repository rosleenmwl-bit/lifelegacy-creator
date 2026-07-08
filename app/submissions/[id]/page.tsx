import Link from "next/link";
import { notFound } from "next/navigation";
import { DraftReview } from "./DraftReview";
import { StatusControl } from "./StatusControl";
import { formatDate, productLabel, statusClass, statusLabels } from "@/lib/format";
import { getSubmission } from "@/lib/data";

export default async function SubmissionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data: submission, error } = await getSubmission(id);

  if (error || !submission) {
    if (error?.code === "PGRST116") notFound();
    return (
      <main className="shell page">
        <Link href="/" className="back-link">Back to dashboard</Link>
        <div className="state error">Something went wrong while loading this submission.</div>
      </main>
    );
  }

  return (
    <main className="shell page">
      <Link href="/" className="back-link">Back to dashboard</Link>
      <div className="detail-header">
        <div>
          <p className="eyebrow">{productLabel(submission.product_type)}</p>
          <h1>{submission.full_name}</h1>
        </div>
        <span className={statusClass(submission.status)}>{statusLabels[submission.status]}</span>
      </div>

      <div className="detail-grid">
        <div>
          <section className="detail-card">
            <h2>Project Details</h2>
            <div className="detail-list">
              <div><span>Email</span><strong>{submission.email ?? "Not provided"}</strong></div>
              <div><span>Birth year</span><strong>{submission.birth_year ?? "Not provided"}</strong></div>
              <div><span>Location</span><strong>{submission.location ?? "Not provided"}</strong></div>
              <div><span>Created</span><strong>{formatDate(submission.created_at)}</strong></div>
            </div>
          </section>

          <section className="detail-card">
            <div className="memory-header">
              <h2>Photos</h2>
              <span className="muted">{submission.photos.length} uploaded</span>
            </div>
            {submission.photos.length === 0 ? (
              <p className="state">No photos have been added yet.</p>
            ) : (
              <div className="photo-grid">
                {submission.photos.map((photo) => (
                  <figure className="photo-tile" key={photo.id}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo.storage_url} alt={photo.caption ?? "Legacy upload"} />
                    <p>{photo.caption ?? photo.decade ?? "Family photo"}</p>
                  </figure>
                ))}
              </div>
            )}
          </section>

          <section className="detail-card">
            <div className="memory-header">
              <h2>Memories</h2>
              <span className="muted">{submission.memories.length} saved</span>
            </div>
            {submission.memories.length === 0 ? (
              <p className="state">No memories have been saved yet.</p>
            ) : (
              submission.memories.map((memory) => (
                <article className="memory-card" key={memory.id}>
                  <strong>{memory.prompt}</strong>
                  <p>{memory.response}</p>
                </article>
              ))
            )}
          </section>
        </div>

        <aside>
          <section className="detail-card">
            <StatusControl id={submission.id} status={submission.status} />
          </section>

          <section className="detail-card">
            <h2>AI Drafts</h2>
            {submission.ai_drafts.length === 0 ? (
              <p className="state">No AI draft yet. New submissions attempt draft generation after intake.</p>
            ) : (
              submission.ai_drafts.map((draft) => (
                <article className="draft-card" key={draft.id}>
                  <div className="card-top">
                    <strong>{draft.field_name.replace("_", " ")}</strong>
                    <span className={draft.review_status === "approved" ? "badge badge-ready" : draft.review_status === "rejected" ? "badge badge-draft" : "badge badge-progress"}>
                      {draft.review_status}
                    </span>
                  </div>
                  <p>{draft.generated_value}</p>
                  <DraftReview draft={draft} />
                </article>
              ))
            )}
          </section>

          <section className="detail-card">
            <h2>Status Log</h2>
            {submission.status_logs.length === 0 ? (
              <p className="state">No status changes recorded yet.</p>
            ) : (
              submission.status_logs.map((log) => (
                <article className="memory-card" key={log.id}>
                  <strong>{statusLabels[log.old_status ?? "draft"]} to {statusLabels[log.new_status]}</strong>
                  <p>{formatDate(log.created_at)} by {log.changed_by ?? "builder"}</p>
                </article>
              ))
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}
