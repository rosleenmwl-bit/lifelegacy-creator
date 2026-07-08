import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const review_status = body?.review_status;

  if (review_status !== "approved" && review_status !== "rejected") {
    return NextResponse.json({ error: "Choose approve or reject." }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("ai_drafts")
    .update({
      review_status,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
