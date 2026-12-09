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

| Command                        | What it does        |
| ------------------------------ | ------------------- |
| `pnpm dev`                     | Dev server          |
| `pnpm build`                   | Production build    |
| `pnpm test`                    | Unit tests          |
| `pnpm typecheck`               | TypeScript (strict) |
| `pnpm format` / `format:check` | Prettier            |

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

| Path                 | What's there                                                                |
| -------------------- | --------------------------------------------------------------------------- |
| `src/routes/`        | Pages (About, `work/` with its case studies) and the `api/ask` server route |
| `src/server/`        | Server-only code: ask handler, system prompt, rate limiter                  |
| `src/components/`    | Status windows, tooltip system, pointer hand, cards, ask box                |
| `src/data/`          | All page content — edit these to update the site (and the AI's knowledge)   |
| `src/styles/app.css` | Theme colours, pixel font and shared utilities                              |
| `tests/`             | Unit tests, mirroring `src/` (Vitest + Testing Library)                     |

## How "Ask me" works

`POST /api/ask` validates the question (1–300 chars), rate-limits per IP
(5/min, 30/day) and site-wide (500/day), all in memory, then streams a short
answer from Claude Haiku 5.5 (the SDK retries transient API errors). The
per-IP limit keys on Netlify's `x-nf-client-connection-ip`, falling back to
`X-Forwarded-For` elsewhere. The system
prompt is built once from `src/data/` only (a test checks it imports nothing
that could read the environment) and marked for prompt caching; the model
is told to answer only from that data and to say when it doesn't know. Server
code lives in `src/server/` and never ships to the browser.

## Design notes

- Colours are sampled from a Dragon Quest VIII menu; the pointer is an original
  pixel glove in the spirit of classic Final Fantasy menus.
- Tooltip text is flavour only — nothing important lives solely in a tooltip.
- Keyboard: Tab or arrow keys move between sections. Animations respect the OS
  "reduce motion" setting, and the dialogue box is announced via `aria-live`.
