# Doomsday Countdown

A dramatic countdown for any event. Set a Headline, a date and time, an End Message and a Theme, then send the link. The whole countdown lives in the link, so there is no database and there are no accounts.

The words used in the code are defined in `GLOSSARY.md`. Decisions are recorded in `docs/adr/`.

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
