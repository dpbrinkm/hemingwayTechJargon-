# The Jargonway App

A parody of the [Hemingway readability checker](https://hemingwayapp.com/readability-checker).
Instead of a reading grade level, it scores **tech jargon**: how much insider
context a reader needs to understand a tweet or a website. A plumber sits at the
low end; a Sand Hill Road VC sits at the top.

## How it works

- **Claude scores the comprehension gap** (not just buzzword density). Plain
  words that hide insider concepts still score high.
- A **jargon dictionary** highlights surface buzzwords live as you type. It does
  not affect the score.
- **Translate to human** rewrites the text in plain English on demand.
- Paste text directly, or drop in a URL and it fetches + extracts the page.

## Setup

```bash
npm install
cp .env.example .env.local   # add your ANTHROPIC_API_KEY
npm run dev
```

Open http://localhost:3000. Try the two bundled examples (rundemon.ai ~14,
humanlayer.dev ~84) to see the low and high ends of the scale.

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind v4 · `@anthropic-ai/sdk` · cheerio.

See `docs/plans/2026-07-02-jargonway-design.md` for the full design.
