# Doomsday Countdown

A dramatic countdown for any event. Set a Headline, a date and time, an End Message and a Theme, then send the link. The whole countdown lives in the link, so there is no database and there are no accounts.

The words used in the code are defined in `GLOSSARY.md`. Decisions are recorded in `docs/adr/`.

## Embed it

Press **Copy embed code** on any countdown and paste the result into your page:

```html
<iframe
  src="https://doomday-countdown.vercel.app/embed?t=1900000000&h=Launch+day&c=red"
  title="Countdown"
  allow="autoplay"
  style="width: 100%; aspect-ratio: 16/9; border: 0"
></iframe>
```

The embed shows only the countdown. Browsers may block sound until the visitor clicks it, and another click turns the sound off.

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

## Contribute

Bug reports and pull requests are welcome. Open an [issue](https://github.com/NAK110/doomday-countdown/issues) before you start a large change. Run the checks above before you send a pull request.

## Author

Made by [NAK110](https://github.com/NAK110).

## License

[MIT](LICENSE). The ui-sdk skill in `.claude/skills/ui-sdk` is copied from [vercel-labs/ui](https://github.com/vercel-labs/ui) and keeps its [Apache 2.0 license](.claude/skills/ui-sdk/LICENSE).
