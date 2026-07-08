import { unstable_noStore as noStore } from "next/cache";
import { createClient } from "./supabase/server";
import type { SubmissionWithRelations } from "./types";

export async function getSubmissions() {
  noStore();
  const supabase = await createClient();
  return supabase
    .from("submissions")
    .select("*, photos(*), memories(*), ai_drafts(*), status_logs(*)")
    .neq("status", "draft")
    .order("created_at", { ascending: false })
    .returns<SubmissionWithRelations[]>();
}

export async function getSubmission(id: string) {
  noStore();
  const supabase = await createClient();
  const result = await supabase
    .from("submissions")
    .select("*, photos(*), memories(*), ai_drafts(*), status_logs(*)")
    .eq("id", id)
    .single<SubmissionWithRelations>();

  if (result.data) {
    result.data.photos.sort((a, b) => a.created_at.localeCompare(b.created_at));
    result.data.memories.sort((a, b) => a.created_at.localeCompare(b.created_at));
    result.data.ai_drafts.sort((a, b) => b.created_at.localeCompare(a.created_at));
    result.data.status_logs.sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  return result;
}
