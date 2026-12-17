# Sean Lightfoot — Portfolio

**Live: [seanlightfoot.com](https://www.seanlightfoot.com)**

A portfolio styled like a JRPG status menu, built as a small full-stack app:

- **Dialogue box** that explains whatever you hover, tap, tab or arrow-key to.
- **"Ask me"** — type a question and an AI narrator answers from the site's own
  data, streamed from a server route backed by the Claude API.
- **Project case studies** — problem, approach, architecture, outcome and evals.

![The About page](docs/screenshot.png)

## Stack

- [TanStack Start](https://tanstack.com/start) + TanStack Router (SSR, file routes, server routes)
- React 19, TypeScript (strict)
- Tailwind CSS v4, Motion
- Claude API via `@anthropic-ai/sdk` (streaming, prompt caching)
- Vitest + Testing Library, Prettier, GitHub Actions CI

## Getting started

```sh
pnpm install
cp .env.example .env   # add ANTHROPIC_API_KEY to enable "Ask me"
pnpm dev               # http://localhost:3000
```

| Command                        | What it does                  |
| ------------------------------ | ----------------------------- |
| `pnpm dev`                     | Dev server                    |
| `pnpm build`                   | Production build              |
| `pnpm test`                    | Unit tests                    |
| `pnpm typecheck`               | TypeScript (strict)           |
| `pnpm eval`                    | "Ask me" eval (calls the API) |
| `pnpm format` / `format:check` | Prettier                      |

## Deploy (Netlify)

`@netlify/vite-plugin-tanstack-start` builds SSR and `/api/ask` as Netlify
Functions; `netlify.toml` holds the build settings.

1. Connect the repo in Netlify (no extra build settings needed).
2. Add `ANTHROPIC_API_KEY` under Project configuration → Environment variables,
   with a value for the Production context and the Functions scope, then redeploy.
3. Set a monthly spend limit in the Anthropic Console.

The rate limits live in memory, so on Netlify they're per warm function
instance and reset on cold starts: a speed bump, not a guarantee. The Console
spend limit is the real cap.

Security headers (CSP and friends) are set by request middleware in
`src/start.ts`: Netlify applies `netlify.toml` headers to static files only,
and every page here is server-rendered.

## Project layout

| Path                 | What's there                                                                 |
| -------------------- | ---------------------------------------------------------------------------- |
| `src/routes/`        | Pages (About, `work/` with its case studies) and the `api/ask` server route  |
| `src/server/`        | Server-only code: ask handler, system prompt, rate limiter                   |
| `src/components/`    | Status windows, tooltip system, pointer hand, cards, ask box                 |
| `src/data/`          | All page content — edit these to update the site (and the AI's knowledge)    |
| `src/lib/`           | Code shared by browser and server: question limit, link allowlist, year math |
| `src/start.ts`       | Request middleware that sets the security headers                            |
| `src/styles/app.css` | Theme colours, pixel font and shared utilities                               |
| `tests/`             | Unit tests, mirroring `src/` (Vitest + Testing Library)                      |
| `evals/`             | The "Ask me" eval (`pnpm eval`)                                              |
| `public/`            | Favicon, profile photo and link-preview image                                |
| `docs/`              | README screenshot                                                            |

## How "Ask me" works

`POST /api/ask` validates the question (1–300 chars), rate-limits per IP
(5/min, 30/day) and site-wide (500/day), all in memory, then streams the answer
from Claude Haiku 5.5 as plain text. The per-IP limit keys on Netlify's
`x-nf-client-connection-ip`, falling back to `X-Forwarded-For` elsewhere, and
the SDK retries transient API errors.

- **Grounding:** the system prompt is built once from `src/data/` only (a test
  checks it imports nothing that could read the environment) and marked for
  prompt caching. The model may connect facts that are there, but not invent
  new ones; questions only Sean can answer (salary, start date) are handed off
  to LinkedIn.
- **Estimates:** skill groups store the year each area started, and the server
  turns them into approximate years, so figures never go stale and the model
  never does the arithmetic.
- **Thinking:** `effort: "high"` lets the model reason in hidden thinking
  blocks before answering; only the answer text is streamed to the visitor.
- **Links:** only the site's own LinkedIn, GitHub and project repo URLs become
  clickable in an answer, so the model can't be steered into producing other
  links.
- **Monitoring:** each answer logs its timing and token counts (never the
  question) to the function logs, so speed and cost are visible on Netlify.

Server code lives in `src/server/` and never ships to the browser.

`pnpm eval` sends 15 real questions through the handler and checks each answer
against the rules the prompt was tuned for: facts (years, numbers, school),
no invented skills, LinkedIn handoffs, declining off-topic requests, length and
plain wording. It calls the API (well under a cent a run), so it runs on demand
rather than in CI.

## Design notes

- Colours are sampled from a Dragon Quest VIII menu; the pointer is an original
  pixel glove in the spirit of classic Final Fantasy menus.
- Tooltip text is flavour only — nothing important lives solely in a tooltip.
- Keyboard: Tab or arrow keys move between sections. Animations respect the OS
  "reduce motion" setting, and the dialogue box is announced via `aria-live`.
- Phones: the dialogue box stays above the on-screen keyboard (Android resizes
  the page; iOS scrolls the input into view), and "Ask me" doesn't autofocus,
  so the suggested questions show before the keyboard does.
