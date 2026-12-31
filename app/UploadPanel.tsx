"use client";
import { useState } from "react";

export default function UploadPanel() {
  const [chapter,setChapter] = useState("Not assigned");
  const [file,setFile] = useState<File|null>(null);
  const [busy,setBusy] = useState(false);
  const [extracting,setExtracting] = useState(false);
  const [resourceId,setResourceId] = useState("");
  const [message,setMessage] = useState("");
  const [questions,setQuestions] = useState<any[]>([]);
  async function upload() {
    if (!file) return;
    setBusy(true); setMessage(""); setQuestions([]); setResourceId("");
    const body = new FormData(); body.append("file",file); body.append("chapter",chapter);
    try {
      const res = await fetch("/api/upload",{method:"POST",body});
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setResourceId(data.id);
      setMessage("Uploaded successfully. You can now extract question drafts from this PDF.");
      setFile(null);
    } catch(e:any) { setMessage(e.message || "Something went wrong"); }
    finally { setBusy(false); }
  }
  async function extract() {
    if (!resourceId) return;
    setExtracting(true); setMessage(""); setQuestions([]);
    try {
      const res = await fetch("/api/resources/"+resourceId+"/extract",{method:"POST"});
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Extraction failed");
      setQuestions(data.questions || []);
      setMessage("Found "+data.count+" question drafts. Review every one against the original PDF.");
    } catch(e:any) { setMessage(e.message || "Extraction failed"); }
    finally { setExtracting(false); }
  }
  return <section className="panel">
    <h2>Upload a resource</h2>
    <label htmlFor="chapter">Chapter</label>
    <select className="input" id="chapter" value={chapter} onChange={e=>setChapter(e.target.value)}>
      {["Not assigned","Chemical Reactions and Equations","Acids, Bases and Salts","Metals and Non-metals","Carbon and its Compounds","Life Processes","Control and Coordination","How do Organisms Reproduce?","Heredity","Light – Reflection and Refraction","The Human Eye and the Colourful World","Electricity","Magnetic Effects of Electric Current","Our Environment"].map(x=><option key={x}>{x}</option>)}
    </select>
    <label htmlFor="resource">PDF file (max 25 MB)</label>
    <input className="input" id="resource" type="file" accept="application/pdf,.pdf" onChange={e=>setFile(e.target.files?.[0] ?? null)}/>
    <button className="btn" onClick={upload} disabled={!file||busy}>{busy?"Uploading…":"Upload PDF"}</button>
    {message && <p className="notice">{message}</p>}
    {resourceId && <div><button className="btn" onClick={extract} disabled={extracting}>{extracting?"Extracting…":"Extract questions from this PDF"}</button><p className="muted"><small>Uses only this PDF. Drafts are not considered verified until checked against the source.</small></p></div>}
    {questions.length>0 && <div className="questionDrafts"><h3>Question drafts ({questions.length})</h3>{questions.map((q,i)=><article className="questionDraft" key={i}><b>Q{i+1}.</b> {q.exact_text}<div className="muted"><small>Page: {q.source_page ?? "Not identified"} · Marks: {q.marks ?? "Not identified"} · Needs source review</small></div></article>)}</div>}
  </section>;
}
