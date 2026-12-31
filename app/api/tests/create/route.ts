import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
export const runtime = "nodejs";
export async function POST(req:Request){
 try{
  const body=await req.json();
  const resourceIds=Array.isArray(body.resourceIds)?[...new Set(body.resourceIds.filter((x:unknown)=>typeof x==="string"&&x.length>0))]:(typeof body.resourceId==="string"?[body.resourceId]:[]);
  const all=body.all===true;
  const count=all?Number.MAX_SAFE_INTEGER:Number(body.count);
  if(!resourceIds.length||resourceIds.length>50||!Number.isInteger(count)||count<1||(!all&&count>500))return NextResponse.json({error:"Select at least one source and choose a valid test size."},{status:400});
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.json({error:"Sign in to create tests."},{status:401});
  const {data,error}=await supabase.from("questions").select("id,resource_id,exact_text,source_page,marks,question_type").in("resource_id",resourceIds).eq("extraction_status","verified");
  if(error)return NextResponse.json({error:error.message},{status:500});
  const pool=data??[];
  if(!pool.length)return NextResponse.json({error:"No verified questions in the selected sources. Review the extracted drafts first."},{status:422});
  const shuffled=[...pool].sort(()=>Math.random()-0.5);
  return NextResponse.json({questions:shuffled.slice(0,all?pool.length:Math.min(count,pool.length)),available:pool.length,sourceCount:resourceIds.length});
 }catch{return NextResponse.json({error:"Could not build the test."},{status:400})}
}
