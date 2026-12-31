# Study Lab — source-only mastery practice

A mobile-first, multi-subject study workspace inspired by interactive exam-practice sites. Upload your own PDFs and Word documents, review extracted questions, build tests only from approved source questions, write answers, and receive source-grounded feedback.

## Implemented in the repository
- Upload PDF and Word (.docx) study documents (25 MB each).
- Extract selectable text on the server.
- AI-assisted extraction of question drafts from the uploaded material only.
- Review each draft against the original source; verify or reject it.
- Upload several source documents together and combine selected documents in one test.
- Correct extracted question wording, then verify or reject it against the original document.
- Generate full-coverage tests from every verified question in the selected sources by default; shorter tests are optional. No outside or newly invented questions are added to a test.
- Write and submit answers in the test interface.
- Evaluate answers using only the extracted text of the uploaded sources that supplied the test questions.
- Award marks when the source specifies marks; otherwise provide qualitative feedback without inventing a score.

## Important limitations
- Scanned/image-only PDFs need OCR, not implemented yet.
- Source page and marks metadata cannot yet be edited in the review screen; question wording can be corrected.
- Test attempts and mastery history are not yet saved across sessions.
- No timed mode, topic coverage dashboard, spaced-revision scheduler, or account sign-in yet.
- Extraction and evaluation are AI-assisted and can make mistakes. Verify every question against its source. Feedback is not an official CBSE marking scheme.

## Supabase setup
Run `schema.sql` in the Supabase SQL editor. The SQL creates the resource/question tables and a private storage bucket. The current permissive database policies are only suitable for a private single-user prototype; do not expose this project publicly until owner-scoped authentication and storage policies are implemented.

## Environment variables
Configure these in Vercel Project Settings → Environment Variables or in local `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
```

Keep the OpenAI key server-side and never commit real credentials.

## Local development
Use Node.js 20+, then run:

```bash
npm install
npm run dev
```

Open http://localhost:3000.
