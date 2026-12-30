# Science Lab — starter project

A mobile-friendly Next.js foundation for a private, source-grounded Class 10 Science practice site.

## What works in this starter
- Next.js app shell and mobile-friendly dashboard
- Chapter selector and PDF upload UI
- Server-side upload endpoint
- Supabase Storage upload and resource metadata record
- Resource list from the database

## What is not implemented yet
- User sign-in and owner-specific access policies
- AI PDF extraction and exact-question verification
- Test generation and timed test runner
- CBSE marking-scheme generation and written-answer evaluation
- Progress and mastery analytics

These are intentionally not represented as working features. Exact transcription must be checked against the original PDF before a question is considered verified.

## Setup
1. Create a Supabase project.
2. In Supabase SQL Editor, run `supabase/schema.sql`.
3. Copy `.env.example` to `.env.local` and fill in the Supabase URL and anon key.
4. Install Node.js 20 or newer.
5. Run `npm install`, then `npm run dev`.
6. Open http://localhost:3000.

## Deployment
Deploy the repository to Vercel and configure the same environment variables. Do not commit `.env.local`.

## Security before real/private use
This starter is not ready for public multi-user deployment. Add Supabase Auth, an `owner_id` column, owner-based RLS policies and private storage policies before uploading valuable private resources. Keep all service-role and OpenAI keys server-side.

## Planned AI extraction contract
The next API route should:
- Fetch only the selected uploaded PDF from the private storage bucket.
- Send that file to the OpenAI API for extraction.
- Request verbatim question text, answer options, subparts, marks and page references.
- Return uncertain or incomplete extraction as `needs_review`.
- Never create questions from outside sources.
- Keep generated variants in a separate table and disabled by default.
- Require source verification before test inclusion.
