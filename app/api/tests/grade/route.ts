import { NextResponse } from "next/server";
import OpenAI from "openai";
import { createClient } from "@/lib/supabase/server";
export const runtime="nodejs";
export const maxDuration=60;
export async function POST(req:Request){
 try{
  if(!process.env.OPENAI_API_KEY)return NextResponse.json({error:"OPENAI_API_KEY is missing from the deployment environment."},{status:503});
  const body=await req.json();
  const resourceIds=Array.isArray(body.resourceIds)?[...new Set(body.resourceIds.filter((x:unknown)=>typeof x==="string"&&x.length>0))]:(typeof body.resourceId==="string"?[body.resourceId]:[]);
  const answers=Array.isArray(body.answers)?body.answers:[];
  if(!resourceIds.length||resourceIds.length>50||!answers.length||answers.length>100)return NextResponse.json({error:"Selected sources and submitted answers are required."},{status:400});
  const supabase=await createClient();
  const {data:resources,error:resourceError}=await supabase.from("resources").select("id,file_name,source_text").in("id",resourceIds);
  if(resourceError)return NextResponse.json({error:resourceError.message},{status:500});
  if(!resources?.length||resources.some(r=>!r.source_text))return NextResponse.json({error:"Source text is unavailable for one or more selected documents. Re-extract those documents."},{status:422});
  const ids=answers.map((a:any)=>a.id).filter((x:any)=>typeof x==="string");
  const {data:questions,error}=await supabase.from("questions").select("id,resource_id,exact_text,marks,source_page").in("resource_id",resourceIds).eq("extraction_status","verified").in("id",ids);
  if(error)return NextResponse.json({error:error.message},{status:500});
  const byId=new Map(answers.map((a:any)=>[a.id,typeof a.answer==="string"?a.answer.slice(0,12000):""]));
  const payload=(questions??[]).map(q=>({id:q.id,question:q.exact_text,source_page:q.source_page,maximum_marks:q.marks,student_answer:byId.get(q.id)||""}));
  if(!payload.length)return NextResponse.json({error:"No verified questions were submitted."},{status:422});
  const sourceText=resources.map(r=>"SOURCE DOCUMENT: "+r.file_name+"\n"+String(r.source_text)).join("\n\n--- NEXT UPLOADED SOURCE ---\n\n");
  if(sourceText.length>90000)return NextResponse.json({error:"The selected source material is too large to evaluate in one pass. Split the test across fewer or shorter source documents so evaluation does not omit source text."},{status:413});
  const client=new OpenAI({apiKey:process.env.OPENAI_API_KEY});
  const completion=await client.chat.completions.create({model:process.env.OPENAI_MODEL||"gpt-4o-mini",response_format:{type:"json_object"},temperature:0,messages:[
   {role:"system",content:"You are a strict but fair CBSE-style answer evaluator. Use ONLY the supplied uploaded source documents as authority. Do not add outside facts or demand details not supported by them. Evaluate each student's answer against the question and the relevant source. Respect equivalent wording when meaning is correct. Do not reward unsupported claims. If the sources do not contain enough information to judge a detail, say so and do not invent a marking rule. Return JSON {results:[{id,marks_awarded,maximum_marks,feedback,missing_points,marking_scheme,status}]}. For questions with a known positive maximum_marks, award an integer from 0 to that maximum. If maximum_marks is null, set marks_awarded and maximum_marks to null and give qualitative feedback only. Status is 'strong','partial','revise', or 'not_answered'. Feedback must be concise, actionable, and grounded in the sources. marking_scheme must be an array of 1 to 6 short, distinct CBSE-style value points that earn the available marks; do not invent points absent from the sources. For MCQs, marking_scheme can be empty. Return correct_option as the exact correct option letter (A, B, C, or D) only when the question and uploaded source clearly establish it; otherwise return null. Status must clearly show whether the selected option is correct. Never claim this is an official CBSE marking scheme."},
   {role:"user",content:"UPLOADED SOURCE MATERIAL (exclusive authority):\n"+sourceText+"\n\nQUESTIONS AND STUDENT ANSWERS:\n"+JSON.stringify(payload)}
  ]});
  const parsed=JSON.parse(completion.choices[0]?.message?.content||"{}");
  const results=Array.isArray(parsed.results)?parsed.results: [];
  const validIds=new Set(payload.map(q=>q.id));
  return NextResponse.json({results:results.filter((r:any)=>validIds.has(r.id)).map((r:any)=>({...r,marking_scheme:Array.isArray(r.marking_scheme)?r.marking_scheme:[],correct_option:typeof r.correct_option==="string"?r.correct_option:null}))});
 }catch(e:any){return NextResponse.json({error:e.message||"Answer evaluation failed."},{status:500})}
}
