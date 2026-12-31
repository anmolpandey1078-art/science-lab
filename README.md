# Science Lab — Class 10 source-based practice

A Next.js starter for uploading your own study PDFs and extracting question drafts strictly from those resources.

## Implemented
- Mobile-friendly dashboard and chapter selector.
- PDF upload to the private Supabase Storage bucket.
- Resource metadata saved in Supabase.
- Server-side PDF text extraction using pdf-parse.
- AI-assisted question extraction using OpenAI, with source-page and marks fields where identifiable.
- Extracted questions are stored as `needs_review` drafts and shown in the interface.
- Question-by-question verification/rejection against the original PDF.
- Test generation draws only from questions explicitly marked `verified` for the selected resource.
- In-session answer writing and answer-sheet submission for generated tests.
- AI evaluation of submitted answers using the uploaded PDF text as the exclusive reference, with marks where source marks are known and qualitative feedback otherwise.

## Not implemented yet
- OCR for scanned/image-only PDFs.
- Editing/correcting extracted question wording and page references.
- Persistent test sessions, timed tests, saved progress and mastery analytics.
- OCR for scanned/image-only PDFs and support for Word documents.
- Progress/mastery analytics and account sign-in.

AI extraction can omit, misread or merge content. Review every draft against its original PDF. Do not treat extracted drafts as verified.

## Required environment variables
Set these in Vercel Project Settings → Environment Variables (and locally in `.env.local`):

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
```

Never commit real keys. Keep the OpenAI key server-side.

## Setup
1. Create a Supabase project.
2. Run the repository's `schema.sql` in Supabase SQL Editor.
3. Add the environment variables above.
4. Install Node.js 20+, then run `npm install` and `npm run dev`.
5. Open http://localhost:3000.

## Security
This remains a single-user prototype, not a public multi-user product. Before public deployment, implement Supabase Auth, owner-scoped row-level security and private storage policies. Review the prototype policies in `schema.sql` before using sensitive or valuable material.
