# The Jargonway App — design

A parody of hemingwayapp.com. Instead of a reading grade level, it gives text a
tech-jargon score: how much insider tech context a reader needs to understand
what the text is actually saying. Low = a plumber gets it. High = a Sand Hill
Road partner gets it.

## Form factor

Web app. Paste text, or paste a URL and it fetches and extracts the page text.

## Scoring engine

The score measures a **comprehension gap**, not buzzword density. Text can use
plain words yet still require deep insider knowledge (e.g. "a teammate with its
own computer" assumes you know what an autonomous AI agent is). That scores high.

- **Claude owns the score.** `/api/score` sends the text to Claude with a rubric
  of six persona tiers and asks it to judge who could understand it. Returns
  `{ score 0-100, tier, flavor, verdict, rationale, worstOffenders[] }`.
- **The dictionary is highlighting only** (`lib/jargon.ts`). A weighted buzzword
  list (mild / medium / spicy / nuclear) underlines surface jargon live as you
  type. It computes no score.
- **Translate to human** (`/api/translate`) is an optional Claude pass that
  rewrites the text in plain English.

## Persona tiers (0-100)

| Band | Tier |
| --- | --- |
| 0-15 | Blue-collar / plain English |
| 16-35 | Normal internet |
| 36-55 | Startup employee |
| 56-72 | Founder on Twitter |
| 73-88 | Seed-stage VC |
| 89-100 | Sand Hill Road partner |

## Architecture

- Next.js (App Router) + TypeScript + Tailwind v4, deploy to Vercel.
- Client page: input with paste/URL toggle + live highlight overlay, results
  panel with gauge, tier, verdict, and worst offenders.
- API routes (`nodejs` runtime): `/api/score`, `/api/translate`, `/api/fetch-url`
  (server fetch + cheerio text extraction).
- `ANTHROPIC_API_KEY` in env; never exposed to the client.

## Bundled examples

- `rundemon.ai` (~14) — sells AI to tradespeople in plain words. Low anchor.
- `humanlayer.dev` (~84) — sells AI to engineers who already speak the dialect.
  High anchor. Plain-ish words, deep insider concepts.

## Known limitations

- The dictionary produces false positives on text that quotes/mocks a buzzword
  ("not a chatbot"). The number comes from Claude, so this only affects
  highlighting, not the score.
- The tier ladder is single-axis (plain → VC). Jargon has flavors (engineer, VC,
  enterprise, crypto); `flavor` is reported as a secondary tag but the number
  stays on one axis. A future add could split the axes.
