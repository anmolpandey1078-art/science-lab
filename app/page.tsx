import UploadPanel from "./UploadPanel";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  let files: any[] = [];
  let setupError = "";
  const supabase = await createClient();
  const { data, error } = await supabase.from("resources").select("id,file_name,subject,chapter,status,created_at").order("created_at", {ascending:false});
  if (error) setupError = error.message;
  else files = data ?? [];

  return <main className="shell">
    <header className="top"><div><div className="brand">◈ Study Lab</div><div className="muted">Shared source-based mastery workspace · saved online</div></div><div className="accountBar"><span className="tag">Shared library</span></div></header>
    <section className="panel"><h1>Your resources. Your questions.</h1><p className="muted">Upload PDFs and Word documents. Questions and evaluation are grounded in uploaded material only.</p>
      <div className="notice">This is a shared public library: uploaded files, questions and test history can be seen and changed by anyone who has the website link. Do not upload private or sensitive documents. AI extraction is a draft; check each question against its source before verifying it.</div>
    </section>
    <div className="grid">
      <div className="tile"><div className="muted">01 · Library</div><h2>Upload resources</h2><p className="muted">Keep NCERT, Exemplar, notes and class documents together.</p></div>
      <div className="tile"><div className="muted">02 · Extraction</div><h2>Exact-question drafts</h2><p className="muted">Keep wording, options and marks, with page references.</p></div>
      <div className="tile"><div className="muted">03 · Practice</div><h2>Tests and marking</h2><p className="muted">Build source-only tests, write answers and get source-grounded feedback.</p></div>
    </div>
    <UploadPanel initialResources={files} />
    <section className="panel"><h2>Uploaded resources</h2>
      {setupError ? <p className="notice">{setupError}</p> : files.length===0 ? <p className="muted">No resources uploaded yet.</p> :
      <ul className="list">{files.map(f=><li key={f.id}><b>{f.file_name}</b><div className="muted"><small>{f.subject || "Other"} · {f.chapter || "Topic not assigned"} · {f.status}</small></div></li>)}</ul>}
    </section>
    <p className="muted"><small>Scanned-document OCR is not yet available. Evaluated attempts are saved to this shared website.</small></p>
  </main>;
}
