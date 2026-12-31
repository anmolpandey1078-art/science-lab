import { NextResponse } from "next/server";
import OpenAI from "openai";
import pdf from "pdf-parse";\nimport mammoth from "mammoth";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!process.env.OPENAI_API_KEY) return NextResponse.json({error:"OPENAI_API_KEY is missing from the deployment environment."},{status:503});
    const { id } = await params;
    const supabase = await createClient();
    const {data:resource,error} = await supabase.from("resources").select("id,file_name,storage_path").eq("id",id).single();
    if (error || !resource) return NextResponse.json({error:"Resource not found."},{status:404});
    const {data:blob,error:downloadError} = await supabase.storage.from("science-resources").download(resource.storage_path);
    if (downloadError || !blob) return NextResponse.json({error:downloadError?.message || "Could not read PDF."},{status:500});
    const parsed = await pdf(Buffer.from(await blob.arrayBuffer()));
    const sourceText = parsed.text.trim().slice(0,90000);
    if (sourceText.length < 80) return NextResponse.json({error:"This document has no usable selectable text. Scanned PDFs need OCR, which is not enabled yet."},{status:422});
    const openai = new OpenAI({apiKey:process.env.OPENAI_API_KEY});
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      response_format:{type:"json_object"},
      messages:[
        {role:"system",content:"You extract questions from a supplied educational PDF. Use ONLY the supplied text. Do not invent, complete, paraphrase, or add questions. Preserve each question's wording and options as faithfully as possible. Ignore headings, examples that are not questions, answers, and explanations. Return JSON with a questions array. Each item has exact_text, question_type, marks, source_page. source_page may be null when not clear. Keep marks null if absent. Do not include answers."},
        {role:"user",content:"Extract all clearly identifiable questions from this document text. Return {questions:[...]}.\n\n"+sourceText}
      ],
      temperature:0
    });
    const raw = completion.choices[0]?.message?.content || "{}";
    const result = JSON.parse(raw);
    const questions = Array.isArray(result.questions) ? result.questions : [];
    if (!questions.length) return NextResponse.json({error:"No questions could be reliably identified in this PDF."},{status:422});
    const rows = questions.filter((q:any)=>typeof q.exact_text==="string" && q.exact_text.trim()).map((q:any)=>({
      resource_id:id,
      source_page:Number.isInteger(q.source_page)?q.source_page:null,
      exact_text:q.exact_text.trim(),
      question_type:typeof q.question_type==="string"?q.question_type:null,
      marks:Number.isInteger(q.marks)?q.marks:null,
      extraction_status:"needs_review"
    }));
    if (!rows.length) return NextResponse.json({error:"The extraction returned no usable question text."},{status:422});
    const {data:inserted,error:insertError} = await supabase.from("questions").insert(rows).select("id,exact_text,source_page,marks,question_type,extraction_status");
    if (insertError) return NextResponse.json({error:insertError.message},{status:500});
    await supabase.from("resources").update({status:"needs_review",source_text:sourceText}).eq("id",id);
    return NextResponse.json({count:rows.length,questions:inserted ?? []});
  } catch (e:any) {
    return NextResponse.json({error:e.message || "Question extraction failed."},{status:500});
  }
}
