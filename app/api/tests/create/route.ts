import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
export const runtime = "nodejs";

function estimateMinutes(q:{marks:number|null;question_type:string|null}){
 const type=(q.question_type||"").toLowerCase();
 if(type.includes("mcq")||type.includes("multiple"))return 1;
 if(type.includes("case")||type.includes("passage"))return 4;
 if(type.includes("long")||(q.marks||0)>=5)return 6;
 if((q.marks||0)===3)return 3;
 if((q.marks||0)===2||type.includes("short"))return 2;
 return 1;
}

export async function POST(req:Request){
 try{
  const body=await req.json();
  const resourceIds=Array.isArray(body.resourceIds)?[...new Set(body.resourceIds.filter((x:unknown)=>typeof x==="string"&&x.length>0))]:(typeof body.resourceId==="string"?[body.resourceId]:[]);
  const timeLimitMinutes=Number(body.timeLimitMinutes||0);
  if(!resourceIds.length||resourceIds.length>50||!Number.isFinite(timeLimitMinutes)||timeLimitMinutes<0||timeLimitMinutes>240)return NextResponse.json({error:"Select at least one source and a valid time limit."},{status:400});
  const supabase=await createClient();
  const {data,error}=await supabase.from("questions").select("id,resource_id,exact_text,source_page,marks,question_type").in("resource_id",resourceIds).eq("extraction_status","verified");
  if(error)return NextResponse.json({error:error.message},{status:500});
  const pool=data??[];
  if(!pool.length)return NextResponse.json({error:"No verified questions in the selected sources. Review the extracted drafts first."},{status:422});
  const shuffled=[...pool].sort(()=>Math.random()-0.5);
  let questions=shuffled;
  let estimatedMinutes=pool.reduce((sum,q)=>sum+estimateMinutes(q),0);
  if(timeLimitMinutes>0){
   questions=[];
   let remaining=timeLimitMinutes;
   for(const q of shuffled){
    const cost=estimateMinutes(q);
    if(cost<=remaining){questions.push(q);remaining-=cost;}
   }
   if(!questions.length){
    const shortest=[...pool].sort((a,b)=>estimateMinutes(a)-estimateMinutes(b))[0];
    questions=[shortest];
    estimatedMinutes=estimateMinutes(shortest);
   }else estimatedMinutes=timeLimitMinutes-remaining;
  }
  return NextResponse.json({questions,available:pool.length,sourceCount:resourceIds.length,estimatedMinutes,fullCoverage:timeLimitMinutes===0});
 }catch{return NextResponse.json({error:"Could not build the test."},{status:400})}
}
