import {NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";
export const runtime="nodejs";
export async function DELETE(_req:Request,{params}:{params:Promise<{id:string}>}){
 try{
  const {id}=await params;
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.json({error:"Sign in to delete sources."},{status:401});
  const {data:resource,error}=await supabase.from("resources").select("id,storage_path").eq("id",id).eq("owner_id",user.id).single();
  if(error||!resource)return NextResponse.json({error:"Source not found."},{status:404});
  const {error:storageError}=await supabase.storage.from("science-resources").remove([resource.storage_path]);
  if(storageError)return NextResponse.json({error:storageError.message},{status:500});
  const {error:deleteError}=await supabase.from("resources").delete().eq("id",id).eq("owner_id",user.id);
  if(deleteError)return NextResponse.json({error:deleteError.message},{status:500});
  return NextResponse.json({success:true});
 }catch{return NextResponse.json({error:"Could not delete source."},{status:500})}
}
