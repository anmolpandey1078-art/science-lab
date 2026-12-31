import { NextResponse } from "next/server";
import OpenAI from "openai";
import pdf from "pdf-parse";
import mammoth from "mammoth";
import { createClient } from "@/lib/supabase/server";
export const runtime="nodejs";
export const maxDuration=60;
export async function POST(_req:Request,{params}:{params:Promise<{id:string}>}){
 try{
  if(!process.env.OPENAI_API_KEY)return NextResponse.json({error:"OPENAI_API_KEY is missing from the deployment environment."},{status:503});
  const {id}=await params;
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.json({error:"Sign in to process your sources."},{status:401});
  const {data:resource,error}=await supabase.from("resources").select("id,file_name,storage_path").eq("id",id).eq("owner_id",user.id).single();
  if(error||!resource)return NextResponse.json({error:"Resource not found."},{status:404});
  const {data:blob,error:downloadError}=await supabase.storage.from("science-resources").download(resource.storage_path);
  if(downloadError||!blob)return NextResponse.json({error:downloadError?.message||"Could not read source document."},{status:500});
  const bytes=Buffer.from(await blob.arrayBuffer());
  const isDocx=resource.file_name.toLowerCase().endsWith(".docx");
  const extracted=isDocx?(await mammoth.extractRawText({buffer:bytes})).value:(await pdf(bytes)).text;
  const fullText=extracted.trim();
  if(fullText.length>90000)return NextResponse.json({error:"This document is too long for one extraction pass. Split it into smaller chapter or section files so no pages are silently skipped."},{status:413});
  const sourceText=fullText;
  if(sourceText.length<80)return NextResponse.json({error:"This file has too little selectable text. Scanned or image-only documents need OCR, which is not enabled yet."},{status:422});
  const openai=new OpenAI({apiKey:process.env.OPENAI_API_KEY});
  const completion=await openai.chat.completions.create({
   model:process.env.OPENAI_MODEL||"gpt-4o-mini",
   response_format:{type:"json_object"},
   temperature:0,
   messages:[
    {role:"system",content:"Extract only clearly identifiable educational questions from the supplied source text. Use ONLY this text. Do not invent, complete, paraphrase or add questions. Preserve wording and options faithfully. Ignore answers and explanations. Return JSON {questions:[{exact_text,question_type,marks,source_page}]}. Use null for unknown marks or page. Do not include answers."},
    {role:"user",content:"Extract all clearly identifiable questions from this uploaded document. Keep every question distinct. Source text follows:\n\n"+sourceText}
   ]
  });
  const result=JSON.parse(completion.choices[0]?.message?.content||"{}");
  const {data:existing}=await supabase.from("questions").select("exact_text").eq("resource_id",id).eq("extraction_status","verified");
  const already=new Set((existing??[]).map(q=>q.exact_text.trim().toLowerCase().replace(/\s+/g," ")));
  const rows=(Array.isArray(result.questions)?result.questions:[]).filter((q:any)=>typeof q.exact_text==="string"&&q.exact_text.trim()&&!already.has(q.exact_text.trim().toLowerCase().replace(/\s+/g," "))).map((q:any)=>({
   resource_id:id,source_page:Number.isInteger(q.source_page)?q.source_page:null,exact_text:q.exact_text.trim(),
   question_type:typeof q.question_type==="string"?q.question_type:null,marks:Number.isInteger(q.marks)?q.marks:null,extraction_status:"needs_review"
  }));
  if(!rows.length){await supabase.from("resources").update({status:"needs_review",source_text:sourceText}).eq("id",id);return NextResponse.json({count:0,questions:[],message:"No new questions found. Previously verified questions were preserved."});}
  await supabase.from("questions").delete().eq("resource_id",id).eq("extraction_status","needs_review");
  const {data:inserted,error:insertError}=await supabase.from("questions").insert(rows).select("id,exact_text,source_page,marks,question_type,extraction_status");
  if(insertError)return NextResponse.json({error:insertError.message},{status:500});
  const {error:updateError}=await supabase.from("resources").update({status:"needs_review",source_text:sourceText}).eq("id",id);
  if(updateError)return NextResponse.json({error:updateError.message},{status:500});
  return NextResponse.json({count:rows.length,questions:inserted??[]});
 }catch(e:any){return NextResponse.json({error:e.message||"Question extraction failed."},{status:500});}
}
