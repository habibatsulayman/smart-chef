# Smart Chef

Smart Chef is a Next.js app that suggests a single practical recipe based on the ingredients you have. It uses Google Gemini to generate concise, well-structured recipes in Markdown and stores successful generations in a local history.

## Features

- Enter ingredients (comma or newline separated) and generate a recipe.
- Submit with the `Enter` key (use `Shift+Enter` for a newline).
- Recipe output is rendered as Markdown with clean typography and dark mode support.
- Copy recipe to clipboard or download as Markdown.
- Expandable History list to browse, search, copy, download, delete, or clear previously generated recipes (persisted in `localStorage`).
- Fallback sample recipe when the API or API key is unavailable.

## Tech Stack

- Next.js (App router)
- React 19 + TypeScript
- Tailwind CSS v4
- `react-markdown` + `remark-gfm` for Markdown rendering
- Server route for Google Gemini integration

## Important Files

- `app/layout.tsx` — root layout, metadata, and providers
- `app/globals.css` — Tailwind and theme variables
- `app/page.tsx` — home page (renders main content)
- `app/components/recipe-form.tsx` — ingredients textarea + submit
- `app/components/recipe-response.tsx` — Markdown-rendered recipe UI
- `app/components/main-content.tsx` — orchestrates form + response
- `app/api/generate/route.ts` — server route that calls Google Gemini and returns Markdown
- `app/context/HistoryContext.tsx` — persisted history storage
- `app/history/page.tsx` — expandable recipe history page

## Environment Variables

Create a `.env.local` file in the project root with your API key (optional — the app has a fallback recipe if the key is missing):

```env
GEMINI_API_KEY=AIzaSy...your-gemini-key...
# Optional overrides:
# GEMINI_MODEL=gemini-3.5-flash-lite
# NEXT_PUBLIC_SITE_URL=https://yourdomain.com
```

Notes:
- Keys are read server-side by `app/api/generate/route.ts`.
- Ensure there are no extra spaces around `=` (e.g. `GEMINI_API_KEY = ...` will break parsing).
- Restart the dev server after changing environment variables.

## Install & Run (local)

Install dependencies:

```bash
npm install
```

Run the dev server:

```bash
npm run dev
```

Open http://localhost:3000 to view the app.

Build for production:

```bash
npm run build
npm start
```

## Usage

1. Enter ingredients in the textarea (comma or newline separated).
2. Press `Enter` to submit (`Shift+Enter` inserts a newline). The textarea clears on submit.
3. The generated recipe appears rendered as Markdown. Use Copy or Download buttons as needed.
4. Successful (non-fallback) generations are saved to the History page, where you can tap any past recipe to expand it.

## Troubleshooting

- If you always get the fallback recipe: check `.env.local` for a valid `GEMINI_API_KEY` and restart the server.
- If your `GEMINI_API_KEY` contains extra whitespace around `=`, remove it.
- Server logs (terminal) will show API error details when calls fail.
