import {NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";
export const runtime="nodejs";
export async function GET(_req:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.json({error:"Sign in to review questions."},{status:401});
 const {data:resource}=await supabase.from("resources").select("id").eq("id",id).eq("owner_id",user.id).maybeSingle();
 if(!resource)return NextResponse.json({error:"Source not found."},{status:404});
 const {data,error}=await supabase.from("questions").select("id,exact_text,source_page,marks,question_type,extraction_status").eq("resource_id",id).order("created_at",{ascending:true});
 if(error)return NextResponse.json({error:error.message},{status:500});
 return NextResponse.json({questions:data??[]});
}
export async function PATCH(req:Request,{params}:{params:Promise<{id:string}>}){
 try{
  const {id:resourceId}=await params;
  const body=await req.json();
  if(typeof body.id!=="string")return NextResponse.json({error:"Question ID is required."},{status:400});
  const update:Record<string,unknown>={};
  if(["verified","rejected","needs_review"].includes(body.status))update.extraction_status=body.status;
  if(typeof body.exact_text==="string"&&body.exact_text.trim()) {update.exact_text=body.exact_text.trim();update.extraction_status="needs_review";}
  if(body.source_page===null||(Number.isInteger(body.source_page)&&body.source_page>0))update.source_page=body.source_page;
  if(body.marks===null||(Number.isInteger(body.marks)&&body.marks>=0))update.marks=body.marks;
  if(!Object.keys(update).length)return NextResponse.json({error:"No valid question changes supplied."},{status:400});
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.json({error:"Sign in to edit questions."},{status:401});
  const {data:resource}=await supabase.from("resources").select("id").eq("id",resourceId).eq("owner_id",user.id).maybeSingle();
  if(!resource)return NextResponse.json({error:"Source not found."},{status:404});
  const {data,error}=await supabase.from("questions").update(update).eq("id",body.id).eq("resource_id",resourceId).select("id,exact_text,source_page,marks,question_type,extraction_status").single();
  if(error||!data)return NextResponse.json({error:error?.message||"Question not found."},{status:404});
  return NextResponse.json({question:data});
 }catch{return NextResponse.json({error:"Could not update question."},{status:400})}
}
