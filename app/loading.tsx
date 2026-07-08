export default function Loading() {
  return (
    <main className="shell section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Loading</p>
          <h2>Submissions</h2>
        </div>
      </div>
      <div className="card-grid" aria-label="Loading submissions">
        {[0, 1, 2].map((item) => (
          <div className="submission-card skeleton" key={item}>
            <span />
            <strong />
            <p />
          </div>
        ))}
      </div>
    </main>
  );
}
