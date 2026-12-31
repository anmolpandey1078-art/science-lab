import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const resourceId = typeof body.resourceId === "string" ? body.resourceId : "";
    const requested = Number(body.count);
    if (!resourceId || !Number.isInteger(requested) || requested < 1 || requested > 50)
      return NextResponse.json({ error: "Choose a resource and a question count from 1 to 50." }, { status: 400 });
    const supabase = await createClient();
    const { data, error } = await supabase.from("questions")
      .select("id,exact_text,source_page,marks,question_type")
      .eq("resource_id", resourceId).eq("extraction_status", "verified");
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    const pool = data ?? [];
    if (!pool.length) return NextResponse.json({ error: "No verified questions yet. Review the extracted drafts against the PDF first." }, { status: 422 });
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    return NextResponse.json({ questions: shuffled.slice(0, Math.min(requested, pool.length)), available: pool.length });
  } catch {
    return NextResponse.json({ error: "Could not build the test." }, { status: 400 });
  }
}
