import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const submissionId = body?.submission_id;

  if (!submissionId) {
    return NextResponse.json({ error: "Missing submission id." }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: submission, error } = await supabase
    .from("submissions")
    .select("full_name, memories(prompt,response)")
    .eq("id", submissionId)
    .single();

  if (error || !submission) {
    return NextResponse.json({ error: "Submission not found." }, { status: 404 });
  }

  try {
    const drafts = await generateDrafts(submission.full_name, submission.memories ?? []);
    const { error: insertError } = await supabase.from("ai_drafts").insert(
      drafts.map((draft) => ({ ...draft, submission_id: submissionId })),
    );

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (draftError) {
    console.error("AI draft generation failed", draftError);
    return NextResponse.json({ ok: false }, { status: 202 });
  }
}

async function generateDrafts(fullName: string, memories: { prompt: string; response: string }[]) {
  const apiKey = process.env.OPENAI_API_KEY;
  const memoryText = memories.map((memory) => `${memory.prompt}: ${memory.response}`).join("\n");

  if (!apiKey) {
    return [
      {
        field_name: "album_title",
        generated_value: `${fullName}: A Life Remembered`,
        source: "rule-based/fallback",
        confidence: 0.62,
        review_status: "unreviewed",
      },
      {
        field_name: "memory_summary",
        generated_value: `${fullName}'s story begins with ${memories[0]?.response ?? "a collection of meaningful family memories"}.`,
        source: "rule-based/fallback",
        confidence: 0.58,
        review_status: "unreviewed",
      },
    ];
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "Return compact JSON with album_title and memory_summary for a family legacy album. Keep the summary to 2 sentences.",
        },
        {
          role: "user",
          content: `Name: ${fullName}\nMemories:\n${memoryText}`,
        },
      ],
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI request failed: ${response.status}`);
  }

  const json = await response.json();
  const parsed = JSON.parse(json.choices[0].message.content);
  return [
    {
      field_name: "album_title",
      generated_value: parsed.album_title,
      source: "openai/gpt-4o",
      confidence: 0.86,
      review_status: "unreviewed",
    },
    {
      field_name: "memory_summary",
      generated_value: parsed.memory_summary,
      source: "openai/gpt-4o",
      confidence: 0.84,
      review_status: "unreviewed",
    },
  ];
}
