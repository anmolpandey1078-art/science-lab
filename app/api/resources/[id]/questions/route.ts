import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase.from("questions")
    .select("id,exact_text,source_page,marks,question_type,extraction_status")
    .eq("resource_id", id).order("created_at", { ascending: true });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ questions: data ?? [] });
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    if (typeof body.id !== "string" || !["verified", "rejected", "needs_review"].includes(body.status))
      return NextResponse.json({ error: "Invalid question update." }, { status: 400 });
    const supabase = await createClient();
    const { data, error } = await supabase.from("questions")
      .update({ extraction_status: body.status })
      .eq("id", body.id).select("id,extraction_status").single();
    if (error || !data) return NextResponse.json({ error: error?.message || "Question not found." }, { status: 404 });
    return NextResponse.json({ question: data });
  } catch {
    return NextResponse.json({ error: "Could not update question." }, { status: 400 });
  }
}
