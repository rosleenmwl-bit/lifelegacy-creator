import Link from "next/link";
import { approvedTitle, completenessScore, formatDate, productLabel, statusClass, statusLabels } from "@/lib/format";
import { getSubmissions } from "@/lib/data";

export default async function Home() {
  const { data: submissions, error } = await getSubmissions();

  return (
    <main>
      <section className="hero">
        <div className="shell hero-grid">
          <div>
            <p className="eyebrow">Legacy Album and Video Intake</p>
            <h1>LifeLegacy Creator</h1>
            <p className="hero-copy">
              Collect family photos, memories, and project details in one calm guided flow.
              The builder dashboard turns every submission into a reviewable legacy project with status tracking.
            </p>
            <div className="actions">
              <Link href="/intake" className="button primary">Start My Legacy</Link>
              <a href="#submissions" className="button secondary">View Dashboard</a>
            </div>
          </div>
          <div className="hero-panel" aria-label="Project summary">
            <span>Live demo data</span>
            <strong>{submissions?.length ?? 0}</strong>
            <p>active legacy projects pulled from Supabase</p>
          </div>
        </div>
      </section>

      <section className="shell section" id="submissions">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Builder Dashboard</p>
            <h2>Submissions</h2>
          </div>
          <Link href="/intake" className="button primary compact">New Intake</Link>
        </div>

        {error ? (
          <div className="state error">Something went wrong. Please check the Supabase environment and try again.</div>
        ) : null}

        {!error && submissions?.length === 0 ? (
          <div className="state">No submissions yet. Start a legacy intake to create the first project.</div>
        ) : null}

        {!error && submissions && submissions.length > 0 ? (
          <div className="card-grid">
            {submissions.map((submission) => {
              const title = approvedTitle(submission.ai_drafts);
              const score = completenessScore(submission);
              return (
                <Link className="submission-card" href={`/submissions/${submission.id}`} key={submission.id}>
                  <div className="card-top">
                    <span className={statusClass(submission.status)}>{statusLabels[submission.status]}</span>
                    <span className="muted">{formatDate(submission.created_at)}</span>
                  </div>
                  <h3>{submission.full_name}</h3>
                  <p>{title?.generated_value ?? productLabel(submission.product_type)}</p>
                  <div className="meta-row">
                    <span>{submission.photos.length} photos</span>
                    <span>{submission.memories.length} memories</span>
                    <span>{score >= 50 ? "Well-documented" : `${score}% complete`}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : null}
      </section>
    </main>
  );
}
