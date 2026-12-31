import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
export const runtime = "nodejs";
const MAX_BYTES = 25 * 1024 * 1024;
export async function POST(req: Request) {
 try {
  const form=await req.formData();
  const file=form.get("file");
  const chapter=String(form.get("chapter")||"");
  const subject=String(form.get("subject")||"Other");
  if(!(file instanceof File))return NextResponse.json({error:"Choose a PDF or Word document first."},{status:400});
  const lower=file.name.toLowerCase();
  const isPdf=lower.endsWith(".pdf")||file.type==="application/pdf";
  const isDocx=lower.endsWith(".docx")||file.type==="application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  if(!isPdf&&!isDocx)return NextResponse.json({error:"Supported formats: PDF and Word (.docx)."}, {status:400});
  if(file.size>MAX_BYTES)return NextResponse.json({error:"File exceeds the 25 MB limit."},{status:413});
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.json({error:"Sign in to upload your study sources."},{status:401});
  const id=crypto.randomUUID();
  const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
  const path=`${user.id}/${id}/${safeName}`;
  const bytes=new Uint8Array(await file.arrayBuffer());
  const contentType=isPdf?"application/pdf":"application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  const {error:storageError}=await supabase.storage.from("science-resources").upload(path,bytes,{contentType,upsert:false});
  if(storageError)return NextResponse.json({error:storageError.message},{status:500});
  const {data,error:dbError}=await supabase.from("resources").insert({id,owner_id:user.id,file_name:file.name,storage_path:path,chapter,subject,status:"uploaded"}).select("id").single();
  if(dbError){await supabase.storage.from("science-resources").remove([path]);return NextResponse.json({error:dbError.message},{status:500});}
  return NextResponse.json({id:data.id});
 }catch(e:any){return NextResponse.json({error:e.message||"Upload failed."},{status:500});}
}
