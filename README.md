# Study Lab — source-only mastery practice

A mobile-first, multi-subject study workspace inspired by interactive exam-practice sites. Upload your own PDFs and Word documents, review extracted questions, build tests only from approved source questions, write answers, and receive source-grounded feedback.

## Implemented in the repository
- Upload PDF and Word (.docx) study documents (25 MB each).
- Extract selectable text on the server.
- AI-assisted extraction of question drafts from the uploaded material only.
- Review each draft against the original source; verify or reject it.
- Upload several source documents together and combine selected documents in one test.
- Correct extracted question wording, source page and marks, then verify or reject it against the original document.
- Generate full-coverage tests from every verified question in the selected sources by default; shorter tests are optional. No outside or newly invented questions are added to a test.
- Write and submit answers in the test interface.
- Optional timed tests and per-question mark-for-review controls.
- Keep the latest 20 evaluated attempts in local browser history (on that device only).
- Show a mastery overview and a local spaced-revision queue: weak responses return after 1 day, partial responses after 2 days, and strong responses after 7 days.
- Delete uploaded source documents and their extracted questions from the library.
- Evaluate answers using only the extracted text of the uploaded sources that supplied the test questions.
- Award marks when the source specifies marks; otherwise provide qualitative feedback without inventing a score.

## Important limitations
- Scanned/image-only PDFs need OCR, not implemented yet.
- Scanned/image-only PDFs still need OCR; selectable-text PDFs and DOCX files are supported.
- Attempt history is stored locally in the browser, not synced across devices or accounts.
- The mastery overview and revision queue are local to this browser/device; they are not synced between devices.
- Extraction and evaluation are AI-assisted and can make mistakes. Verify every question against its source. Feedback is not an official CBSE marking scheme.

## Supabase setup
1. Create a Supabase project.
2. Run the complete `schema.sql` in the Supabase SQL editor. It creates the resource/question tables, private storage bucket, and owner-scoped database/storage policies.
3. In Supabase Authentication → Providers, enable Email. Configure the site URL and allowed redirect URLs for your deployed domain and localhost during development.
4. Create an account from the Study Lab sign-in page. Each account can access only its own uploaded documents and questions.
5. Older prototype resources without an `owner_id` will not appear under the secure policies; re-upload those source files after signing in.

## Environment variables
Configure these in Vercel Project Settings → Environment Variables or in local `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
```

Keep the OpenAI key server-side and never commit real credentials. The app requires a Supabase project and an OpenAI API key for extraction and answer evaluation.

## Local development
Use Node.js 20+, then run:

```bash
npm install
npm run dev
```

Open http://localhost:3000.
