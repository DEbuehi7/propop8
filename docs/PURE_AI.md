# Pure AI v1

One plain request in, one checked song spec out: ready to paste into Suno
today, and a reference file for Dance8 later. A small library (`lib/pure/`)
and a command line (`scripts/pure/cli.ts`). No website, database or new
service. Audio generation is off.

## Commands

```bash
npm run pure -- status
npm run pure -- prompt "EDO EDO BOY and the Trio in Lagos, 1935" --artist edo --ref "Fela Kuti" --name lagos
npm run pure -- import reply.json --request .pure/prompts/lagos.request.json
npm run pure -- export .pure/specs/<record>.json --to suno
npm run pure -- export .pure/specs/<record>.json --to dance8 --out lagos.dance8.json
npm run pure -- spec "..." --provider claude|openai|gemini     # paid: off by default
```

- **The manual bridge (free):** `prompt` writes a prompt to paste into your
  ChatGPT, Claude or Gemini subscription app. Save the JSON reply and run
  `import`. A pasted reply goes through exactly the same checks as an API reply.
- **Paid calls:** `spec` makes one API call, only when `PURE_ALLOW_PAID=true`,
  the provider's key is set, the model's price is known and the worst case
  fits under `PURE_MONTHLY_CAP_USD` (default `0`). No retries, no switching
  providers. Before the first live call, check the OpenAI and Gemini model ids
  and prices in `lib/pure/providers/` against the official pricing pages.
- Everything is written under `.pure/` (gitignored): `prompts/`, `specs/` and
  the spend ledger `ledger.jsonl`.

## What is checked (`lib/pure/checks.ts`)

| Check | Rule |
|---|---|
| KIRTLED | Plain triads only; each change crosses one shared side (one voice moves by a step), through `lib/dance8/harmony`; the loop comes home; three voices, which singers or an instrument may carry |
| Identity | Family, ensemble and embodiment exist in `canon/pure/artists.json`; every singer is in the ensemble |
| Rights | No listed or referenced real-artist name in the song. A screen only: it does not prove originality, licensing or legal clearance |
| Format | Style under 1,000 characters, 40 to 220 BPM, a meaning for every non-English line |

## Evidence levels

A record is `invalid`, `structural` (right shape) or `canonical` (every check
passed); an export is a prompt. Pure AI v1 never claims rendered audio, audio
that follows the spec, or a Dance8 performance that ran.

## Artists

Three families only: T.E.H.O. B9, Stuttr and EDO EDO BOY (solo, Trio, Quad,
Five). Humanoid, cybernetic, brick-built, AIM-B5R facade, Seamless Threads and
energy/PAW are looks of a parent, never new artists. The Trio is checked
against canon (`KIRTLED_TRIO`). Fields marked TODO wait for Daniel.

## Untouched

Dance8 contracts, runtime and thresholds (`fixtures/policy-v1.json`), the
KIRTLED canon, the B5R screen, the vault rules and production behaviour.
