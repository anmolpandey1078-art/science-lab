import UploadPanel from "./UploadPanel";
import ThemeToggle from "./ThemeToggle";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  let files: any[] = [];
  let setupError = "";
  const supabase = await createClient();
  const { data, error } = await supabase.from("resources").select("id,file_name,subject,chapter,status,created_at").order("created_at", { ascending: false });
  if (error) setupError = error.message;
  else files = data ?? [];
  const subjects = [...new Set(files.map((file) => file.subject).filter(Boolean))];

  return (
    <main id="top" className="shell siteShell">
      <header className="top siteTop">
        <a className="brand brandLink" href="#"><span className="brandMark">✳</span> Study Lab</a>
        <nav className="topNav" aria-label="Main navigation">
          <a href="#how-it-works">How it works</a><a href="#library">My library</a>
          <a className="navCta" href="#workspace">Open workspace <span>↗</span></a><ThemeToggle />
        </nav>
      </header>
      <section className="hero">
        <div className="heroCopy">
          <div className="eyebrow"><span className="eyebrowDot" /> YOUR NOTES. YOUR TEST. YOUR MASTERY.</div>
          <h1>Don't just read it.<br /><span>Prove you know it.</span></h1>
          <p className="heroLead">Turn your own PDFs and notes into focused tests. Practise, write your answers, and find the gaps — using only the material you upload.</p>
          <div className="heroActions"><a className="primaryCta" href="#workspace">Build my first test <span>→</span></a><a className="textCta" href="#how-it-works">See how it works <span>↓</span></a></div>
          <div className="trustLine"><span>✓</span> Source-based questions <span>·</span> <span>✓</span> Full-coverage practice <span>·</span> <span>✓</span> Answer feedback</div>
        </div>
        <div className="heroVisual" aria-label="Illustrative test preview">
          <div className="visualGlow" />
          <div className="floatingNote noteTop"><span className="noteIcon">✎</span><span><b>Your material</b><small>NCERT · Notes · PDFs</small></span></div>
          <div className="previewCard">
            <div className="previewTop"><span className="previewPill">PRACTICE MODE</span><span className="previewDots">•••</span></div>
            <div className="previewTitle">Quick mastery check</div><div className="previewSub">Electricity · From your uploaded notes</div>
            <div className="previewProgress"><span /></div>
            <div className="previewQuestion"><small>QUESTION 04 <span>2 MARKS</span></small><b>State Ohm's law. What does the resistance of a conductor depend on?</b></div>
            <div className="previewAnswer"><span>Write your answer here…</span><i>↗</i></div>
            <div className="previewBottom"><span>◷ &nbsp; 12:45 left</span><b>04 / 15</b></div>
          </div>
          <div className="floatingNote noteBottom"><span className="scoreIcon">✓</span><span><b>Know what to revise</b><small>Clear feedback after every test</small></span></div>
          <div className="scribble">learn it <span>→</span> test it <span>→</span> own it</div>
        </div>
        <div className="heroStamp"><b>{files.length.toString().padStart(2,"0")}</b><span>sources<br />in library</span></div>
      </section>
      <section className="quickStrip" aria-label="Study Lab features">
        <div><span className="quickIcon blueIcon">↥</span><span><b>Bring your own material</b><small>PDFs and Word documents</small></span></div>
        <div><span className="quickIcon yellowIcon">✦</span><span><b>Review every question</b><small>Check it against the source</small></span></div>
        <div><span className="quickIcon pinkIcon">◎</span><span><b>Track your learning</b><small>Attempts and revision queue</small></span></div>
      </section>
      <section className="sectionBlock" id="how-it-works">
        <div className="sectionHeading"><div><span className="sectionKicker">A SIMPLE STUDY LOOP</span><h2>From a document to <span>real confidence.</span></h2></div><p>No random internet questions. Your uploaded material stays at the centre of every step.</p></div>
        <div className="stepsGrid">
          <article className="stepCard stepBlue"><span className="stepNumber">01</span><div className="stepEmoji">📚</div><h3>Upload your sources</h3><p>Add NCERT chapters, class notes, worksheets or any study document.</p><span className="stepFoot">YOUR LIBRARY</span></article>
          <article className="stepCard stepYellow"><span className="stepNumber">02</span><div className="stepEmoji">✦</div><h3>Review the questions</h3><p>Extract question drafts, then verify the wording and page against your source.</p><span className="stepFoot">YOUR CONTROL</span></article>
          <article className="stepCard stepPink"><span className="stepNumber">03</span><div className="stepEmoji">✍️</div><h3>Take a mastery test</h3><p>Choose full coverage or a shorter test. Write answers and get source-based feedback.</p><span className="stepFoot">YOUR PROGRESS</span></article>
        </div>
      </section>
      <section className="workspaceIntro"><div><span className="sectionKicker">READY WHEN YOU ARE</span><h2>Your study desk is <span>open.</span></h2><p>Start by adding the material you want to master.</p></div><a className="primaryCta compactCta" href="#workspace">Go to workspace <span>↓</span></a></section>
      <section id="library" className="librarySummary">
        <div className="librarySummaryTitle"><div><span className="sectionKicker">ALL YOUR MATERIAL, TOGETHER</span><h2>Source library</h2></div><span className="libraryCount">{files.length} {files.length===1?"document":"documents"}</span></div>
        {setupError ? <p className="notice">{setupError}</p> : files.length===0 ? <div className="emptyLibrary"><span>＋</span><div><b>Your library is waiting for its first source.</b><small>Upload a document below and it will appear here.</small></div><a href="#workspace">Add a source ↗</a></div> : <div className="libraryChips">{files.slice(0,6).map(file=><div className="libraryChip" key={file.id}><span className="fileGlyph">▤</span><span><b>{file.file_name}</b><small>{file.subject||"Other"} · {file.chapter||"Topic not assigned"}</small></span><span className="fileStatus">{file.status||"saved"}</span></div>)}</div>}
        {subjects.length>0&&<p className="librarySubjects">Subjects in your library: {subjects.join(" · ")}</p>}
      </section>
      <div id="workspace" className="workspaceWrap"><UploadPanel initialResources={files} /></div>
      <footer className="siteFooter"><a className="brand brandLink" href="#top"><span className="brandMark">✳</span> Study Lab</a><span>Built around your sources. Focused on your progress.</span><a href="#top">Back to top ↑</a></footer>
      <p className="publicNotice">Shared website notice: anyone with the link may view or change uploaded files, questions and shared test history. Do not upload private or sensitive documents. AI-extracted questions are drafts and should be checked against the original source before verification. Scanned-document OCR is not yet available.</p>
    </main>
  );
}
