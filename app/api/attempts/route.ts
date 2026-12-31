import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Sign in to view synced attempts." }, { status: 401 });
    const { data, error } = await supabase.from("test_attempts")
      .select("id,question_count,answered_count,results,created_at")
      .eq("owner_id", user.id).order("created_at", { ascending: false }).limit(20);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ attempts: (data ?? []).map((a: any) => ({
      date: a.created_at, count: a.question_count, answered: a.answered_count,
      results: Array.isArray(a.results) ? a.results : []
    })) });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Could not load attempt history." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Sign in to save attempts." }, { status: 401 });
    const body = await req.json();
    const count = Number(body.count), answered = Number(body.answered);
    const results = Array.isArray(body.results) ? body.results.slice(0, 100) : [];
    if (!Number.isInteger(count) || count < 1 || count > 100 || !Number.isInteger(answered) || answered < 0 || answered > count || !results.length) {
      return NextResponse.json({ error: "Invalid attempt data." }, { status: 400 });
    }
    const safeResults = results.map((r: any) => ({
      id: String(r.id || "").slice(0, 100),
      status: ["strong", "partial", "revise", "not_answered"].includes(r.status) ? r.status : "revise",
      marks_awarded: Number.isFinite(r.marks_awarded) ? r.marks_awarded : null,
      maximum_marks: Number.isFinite(r.maximum_marks) ? r.maximum_marks : null,
      feedback: String(r.feedback || "").slice(0, 2000),
      missing_points: Array.isArray(r.missing_points) ? r.missing_points.slice(0, 20).map((x: any) => String(x).slice(0, 300)) : [],
      question: String(r.question || "Question").slice(0, 2000)
    }));
    const { error } = await supabase.from("test_attempts").insert({
      owner_id: user.id, question_count: count, answered_count: answered, results: safeResults
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ saved: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Could not save attempt." }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Sign in to clear synced attempts." }, { status: 401 });
    const { error } = await supabase.from("test_attempts").delete().eq("owner_id", user.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ cleared: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Could not clear attempt history." }, { status: 500 });
  }
}
