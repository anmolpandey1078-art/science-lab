import UploadPanel from "./UploadPanel";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import SignOutButton from "./SignOutButton";

export default async function Home() {
  let files: any[] = [];
  let setupError = "";
  const supabase = await createClient();
  const {data:{user}} = await supabase.auth.getUser();
  if(!user) redirect("/login");
  const { data, error } = await supabase.from("resources").select("id,file_name,subject,chapter,status,created_at").eq("owner_id",user.id).order("created_at", {ascending:false});
  if (error) setupError = error.message;
  else files = data ?? [];

  return <main className="shell">
    <header className="top"><div><div className="brand">◈ Study Lab</div><div className="muted">Your personal source-based mastery workspace</div></div><div className="accountBar"><span className="tag">Private workspace</span><span className="muted"><small>{user.email}</small></span><SignOutButton /></div></header>
    <section className="panel"><h1>Your resources. Your questions.</h1><p className="muted">Upload your own PDFs and Word documents for any subject. Questions and evaluation are grounded in your material only.</p>
      <div className="notice">Important: AI extraction is a draft. Check each extracted question against its source PDF before marking it verified or using it in a test.</div>
    </section>
    <div className="grid">
      <div className="tile"><div className="muted">01 · Library</div><h2>Upload resources</h2><p className="muted">Keep your NCERT, Exemplar, notes and class documents together.</p></div>
      <div className="tile"><div className="muted">02 · Extraction</div><h2>Exact-question drafts</h2><p className="muted">Keep wording, options and marks, with page references.</p></div>
      <div className="tile"><div className="muted">03 · Practice</div><h2>Tests and marking</h2><p className="muted">Build source-only tests, write answers and get source-grounded feedback.</p></div>
    </div>
    <UploadPanel initialResources={files} />
    <section className="panel"><h2>Uploaded resources</h2>
      {setupError ? <p className="notice">{setupError}</p> : files.length===0 ? <p className="muted">No resources uploaded yet.</p> :
      <ul className="list">{files.map(f=><li key={f.id}><b>{f.file_name}</b><div className="muted"><small>{f.subject || "Other"} · {f.chapter || "Topic not assigned"} · {f.status}</small></div></li>)}</ul>}
    </section>
    <p className="muted"><small>AI extraction is a draft: verify every question against its source. Scanned-document OCR is not yet available. Mastery and revision history are stored on this device only.</small></p>
  </main>;
}
