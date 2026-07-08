import Link from "next/link";

export default function NotFound() {
  return (
    <main className="shell page">
      <Link href="/" className="back-link">Back to dashboard</Link>
      <div className="state">Submission not found. It may have been removed or the link may be incorrect.</div>
    </main>
  );
}
