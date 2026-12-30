"use client";
import { useState } from "react";

export default function UploadPanel() {
  const [chapter,setChapter] = useState("Not assigned");
  const [file,setFile] = useState<File|null>(null);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  async function upload() {
    if (!file) return;
    setBusy(true); setMessage("");
    const body = new FormData(); body.append("file",file); body.append("chapter",chapter);
    try {
      const res = await fetch("/api/resources",{method:"POST",body});
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setMessage("Uploaded successfully. Resource ID: "+data.id);
      setFile(null);
    } catch(e:any) { setMessage(e.message || "Something went wrong"); }
    finally { setBusy(false); }
  }
  return <section className="panel">
    <h2>Upload a resource</h2>
    <label htmlFor="chapter">Chapter</label>
    <select className="input" id="chapter" value={chapter} onChange={e=>setChapter(e.target.value)}>
      {["Not assigned","Chemical Reactions and Equations","Acids, Bases and Salts","Metals and Non-metals","Carbon and its Compounds","Life Processes","Control and Coordination","How do Organisms Reproduce?","Heredity","Light – Reflection and Refraction","The Human Eye and the Colourful World","Electricity","Magnetic Effects of Electric Current","Our Environment"].map(x=><option key={x}>{x}</option>)}
    </select>
    <label htmlFor="resource">PDF file (max 25 MB in this starter)</label>
    <input className="input" id="resource" type="file" accept="application/pdf,.pdf" onChange={e=>setFile(e.target.files?.[0] ?? null)}/>
    <button className="btn" onClick={upload} disabled={!file||busy}>{busy?"Uploading…":"Upload PDF"}</button>
    {message && <p className="notice">{message}</p>}
  </section>;
}
