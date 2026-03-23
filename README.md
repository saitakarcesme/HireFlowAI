# HireFlowAI

HireFlowAI is a two-page MVP for tailoring a resume to a real job brief and drafting a short cover letter from the material a candidate already has.

## Tech stack

- Next.js 16 App Router
- TypeScript
- Tailwind CSS 4
- Gemini API

## Features

- Editorial landing page at `/`
- Dedicated workspace at `/workspace`
- Light and dark themes with persistent theme switching
- Text or PDF input mode for both the job description and the resume
- Client-side PDF text extraction before analysis
- Gemini-backed API route that returns structured JSON
- Document-style results for:
  - Match overview
  - Matched skills
  - Missing skills / gaps
  - Tailored professional summary
  - Cover letter
- Cover letter PDF export
- Sample text and sample PDF actions for quick testing
- Basic loading, validation, and error states
- Refined branding, custom tab icon, and PDF export footer

## Getting started

1. Install dependencies:

```bash
npm install
```

2. Create a local environment file:

```powershell
Copy-Item .env.example .env.local
```

3. Add your Gemini API key to `.env.local`:

```bash
GEMINI_API_KEY=your_key_here
```

You can optionally override the default model:

```bash
GEMINI_MODEL=gemini-2.5-flash
```

4. Start the development server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000).

## Project structure

- `src/app/page.tsx`: landing page route
- `src/app/workspace/page.tsx`: workspace route
- `src/app/api/analyze/route.ts`: Gemini-backed analysis endpoint
- `src/components/landing/landing-page.tsx`: marketing page sections
- `src/components/workspace/workspace-shell.tsx`: workspace orchestration
- `src/components/workspace/document-input.tsx`: text/PDF source input UI
- `src/components/workspace/results-document.tsx`: document-style output rendering
- `src/lib/pdf.ts`: client-side PDF loading and text extraction helpers
- `src/lib/export.ts`: cover-letter PDF export helper
- `src/lib/types.ts`: shared request/response types
- `src/lib/validation.ts`: request validation and schema helpers
- `src/lib/gemini.ts`: Gemini request helper

## Notes

- The API route uses structured JSON output so the frontend can render safely.
- The Gemini request runs server-side, so the API key does not ship to the browser.
- Uploaded PDFs are parsed in the browser, and the extracted plain text is sent to the API route.
- There is no authentication or database in this first version by design.

Made by ISA.
