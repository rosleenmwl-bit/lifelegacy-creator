import Link from "next/link";
import { IntakeForm } from "./IntakeForm";

export default function IntakePage() {
  return (
    <main className="shell page">
      <Link href="/" className="back-link">Back to dashboard</Link>
      <div className="detail-header">
        <div>
          <p className="eyebrow">Guided Intake</p>
          <h1>Start My Legacy</h1>
        </div>
      </div>
      <IntakeForm />
    </main>
  );
}
