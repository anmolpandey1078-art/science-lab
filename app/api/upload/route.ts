import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
const MAX_BYTES = 25 * 1024 * 1024;

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    const chapter = String(form.get("chapter") || "Not assigned");
    if (!(file instanceof File)) return NextResponse.json({error:"Choose a PDF first."},{status:400});
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf"))
      return NextResponse.json({error:"Only PDF files are supported in this first version."},{status:400});
    if (file.size > MAX_BYTES) return NextResponse.json({error:"PDF exceeds the 25 MB starter limit."},{status:413});
    const supabase = await createClient();
    const id = crypto.randomUUID();
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
    const path = `${id}/${safeName}`;
    const bytes = new Uint8Array(await file.arrayBuffer());
    const {error:storageError} = await supabase.storage.from("science-resources").upload(path,bytes,{contentType:isPdf?"application/pdf":"application/vnd.openxmlformats-officedocument.wordprocessingml.document",upsert:false});
    if (storageError) return NextResponse.json({error:storageError.message},{status:500});
    const {data,error:dbError} = await supabase.from("resources").insert({id,file_name:file.name,storage_path:path,chapter,status:"uploaded"}).select("id").single();
    if (dbError) {
      await supabase.storage.from("science-resources").remove([path]);
      return NextResponse.json({error:dbError.message},{status:500});
    }
    return NextResponse.json({id:data.id});
  } catch (e:any) {
    return NextResponse.json({error:e.message || "Upload failed."},{status:500});
  }
}
