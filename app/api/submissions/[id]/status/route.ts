import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { statusOrder } from "@/lib/format";
import type { SubmissionStatus } from "@/lib/types";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const nextStatus = body?.status as SubmissionStatus | undefined;

  if (!nextStatus || !statusOrder.includes(nextStatus) || nextStatus === "draft") {
    return NextResponse.json({ error: "Choose a valid status." }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: submission, error: readError } = await supabase
    .from("submissions")
    .select("id,status")
    .eq("id", id)
    .single();

  if (readError || !submission) {
    return NextResponse.json({ error: "Submission not found." }, { status: 404 });
  }

  const currentIndex = statusOrder.indexOf(submission.status as SubmissionStatus);
  const nextIndex = statusOrder.indexOf(nextStatus);
  if (nextIndex < currentIndex) {
    return NextResponse.json({ error: "Status can only move forward." }, { status: 400 });
  }

  if (submission.status === nextStatus) {
    return NextResponse.json({ ok: true });
  }

  const { error: updateError } = await supabase
    .from("submissions")
    .update({ status: nextStatus })
    .eq("id", id);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  await supabase.from("status_logs").insert({
    submission_id: id,
    old_status: submission.status,
    new_status: nextStatus,
    changed_by: "builder",
  });

  return NextResponse.json({ ok: true });
}
