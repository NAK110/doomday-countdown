# Doomsday Countdown

A dramatic countdown for any event. Set a Headline, a date and time, an End Message and a Theme, then send the link. The whole countdown lives in the link, so there is no database and there are no accounts.

The words used in the code are defined in `GLOSSARY.md`. Decisions are recorded in `docs/adr/`.

## Tech stack

| Area                   | Tools                                        |
| ---------------------- | -------------------------------------------- |
| Framework              | Next.js 16 (App Router, Turbopack), React 19 |
| Language               | TypeScript 7                                 |
| Styling                | Tailwind CSS 4                               |
| UI components          | ui-sdk                                       |
| Icons                  | Lucide                                       |
| Font                   | Jost, loaded with `next/font`                |
| Art                    | Inline SVG                                   |
| Sound                  | Web Audio API                                |
| Unit tests             | Vitest, Testing Library                      |
| End-to-end tests       | Playwright                                   |
| Linting and formatting | Oxlint, Prettier                             |
| Pre-commit checks      | Husky, lint-staged                           |
| Package manager        | pnpm                                         |
| Runtime                | Node 26                                      |

## Run it

You need Node 26 and pnpm.

```bash
pnpm install
pnpm dev
```

## Check it

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm exec playwright install chromium
pnpm test:e2e
```

The art is drawn in code and the sounds are generated in the browser, so the project ships no image or audio files from anyone else.
