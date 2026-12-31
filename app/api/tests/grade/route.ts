import { NextResponse } from "next/server";
import OpenAI from "openai";
import { createClient } from "@/lib/supabase/server";
export const runtime = "nodejs";
export const maxDuration = 60;
export async function POST(req:Request){
 try{
  if(!process.env.OPENAI_API_KEY)return NextResponse.json({error:"OPENAI_API_KEY is missing from the deployment environment."},{status:503});
  const body=await req.json();
  const resourceId=typeof body.resourceId==="string"?body.resourceId:"";
  const answers=Array.isArray(body.answers)?body.answers:[];
  if(!resourceId||!answers.length||answers.length>50)return NextResponse.json({error:"A resource and submitted answers are required."},{status:400});
  const supabase=await createClient();
  const {data:resource,error:resourceError}=await supabase.from("resources").select("source_text").eq("id",resourceId).single();
  if(resourceError||!resource?.source_text)return NextResponse.json({error:"Source text is unavailable. Re-extract this PDF after applying the latest database schema."},{status:422});
  const ids=answers.map((a:any)=>a.id).filter((x:any)=>typeof x==="string");
  const {data:questions,error}=await supabase.from("questions").select("id,exact_text,marks,source_page").eq("resource_id",resourceId).eq("extraction_status","verified").in("id",ids);
  if(error)return NextResponse.json({error:error.message},{status:500});
  const byId=new Map(answers.map((a:any)=>[a.id,typeof a.answer==="string"?a.answer.slice(0,12000):""]));
  const payload=(questions||[]).map(q=>({id:q.id,question:q.exact_text,source_page:q.source_page,maximum_marks:q.marks,student_answer:byId.get(q.id)||""}));
  if(!payload.length)return NextResponse.json({error:"No verified questions were submitted."},{status:422});
  const client=new OpenAI({apiKey:process.env.OPENAI_API_KEY});
  const completion=await client.chat.completions.create({model:process.env.OPENAI_MODEL||"gpt-4o-mini",response_format:{type:"json_object"},temperature:0,messages:[
   {role:"system",content:"You are a strict but fair CBSE-style answer evaluator. Use ONLY the supplied source material as the authority. Do not add outside facts or demand details not supported by the source. Evaluate each student's answer against the question and source. Respect equivalent wording when meaning is correct. Do not reward unsupported claims. If the source does not contain enough information to judge a detail, say so and do not invent a marking rule. Return JSON {results:[{id,marks_awarded,maximum_marks,feedback,missing_points,status}]}. For questions with a known positive maximum_marks, award an integer from 0 to that maximum. If maximum_marks is null, set marks_awarded and maximum_marks to null and give qualitative feedback only. Status is 'strong','partial','revise', or 'not_answered'. Feedback must be concise, actionable, and grounded in the source. Never reveal fabricated official marking schemes."},
   {role:"user",content:"SOURCE MATERIAL (exclusive authority):\n"+String(resource.source_text).slice(0,90000)+"\n\nQUESTIONS AND STUDENT ANSWERS:\n"+JSON.stringify(payload)}
  ]});
  const parsed=JSON.parse(completion.choices[0]?.message?.content||"{}");
  const results=Array.isArray(parsed.results)?parsed.results:[];
  return NextResponse.json({results});
 }catch(e:any){return NextResponse.json({error:e.message||"Answer evaluation failed."},{status:500})}
}
