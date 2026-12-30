import UploadPanel from "@/components/UploadPanel";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  let files: any[] = [];
  let setupError = "";
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("resources").select("id,file_name,chapter,status,created_at").order("created_at", {ascending:false});
    if (error) setupError = error.message;
    else files = data ?? [];
  } catch { setupError = "Connect Supabase and run the SQL setup to enable your library."; }

  return <main className="shell">
    <header className="top"><div><div className="brand">⚗ Science Lab</div><div className="muted">Class 10 CBSE · Your source-based practice workspace</div></div><span className="tag">Private project starter</span></header>
    <section className="panel"><h1>Your resources. Your questions.</h1><p className="muted">Upload your own PDFs. Questions are extracted from those files; outside question sources are not used.</p>
      <div className="notice">Important: AI extraction is a draft. Check each extracted question against its source PDF before marking it verified or using it in a test.</div>
    </section>
    <div className="grid">
      <div className="tile"><div className="muted">01 · Library</div><h2>Upload resources</h2><p className="muted">Keep your NCERT, Exemplar and batch PDFs together.</p></div>
      <div className="tile"><div className="muted">02 · Extraction</div><h2>Exact-question drafts</h2><p className="muted">Keep wording, options and marks, with page references.</p></div>
      <div className="tile"><div className="muted">03 · Practice</div><h2>Tests and marking</h2><p className="muted">Build source-only tests and CBSE-style answer rubrics.</p></div>
    </div>
    <UploadPanel />
    <section className="panel"><h2>Uploaded resources</h2>
      {setupError ? <p className="notice">{setupError}</p> : files.length===0 ? <p className="muted">No resources uploaded yet.</p> :
      <ul className="list">{files.map(f=><li key={f.id}><b>{f.file_name}</b><div className="muted"><small>{f.chapter || "Chapter not assigned"} · {f.status}</small></div></li>)}</ul>}
    </section>
    <p className="muted"><small>Starter version: sign-in, source verification, test generation and grading are the next implementation milestones. Do not upload sensitive personal documents.</small></p>
  </main>;
}
