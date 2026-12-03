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
  providers. Default models and verified prices (2026-12-03, per million
  tokens): Claude `claude-sonnet-5-5` $2 / $10, OpenAI `gpt-6-luna` $0.10 /
  $0.50 (replaces the deprecated `gpt-5.4-nano`), Gemini
  `gemini-3.1-flash-lite` $0.25 / $1.50. Any model can be picked with
  `--model`; one without a price in `lib/pure/providers/` is refused.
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

## Concept visuals (reference only, not canon)

Three concept images from the ChatGPT review of 2 Dec 2026, kept in
`docs/pure/concepts/` as documentation. They are illustrations, not approved
visual canon, and several labels on them are wrong. Where an image and this
page disagree, this page and the code win.

| Image | Use it for | Corrections |
|---|---|---|
| [01 Intelligence diagram](pure/concepts/01-intelligence-diagram.jpg) | The shape of the system: three providers feed Pure AI's reduce, recombine and validate; canon constrains it; Dance8 executes | G.A.T.E.S. is **Genome, AIM, Triadic, EDO, System** (not "Governance, Access, Taxonomy, Execution"). KIRTLED is the **triangle-chord instrument and harmony rule set** (not "identity, rules, rights, lineage"). Every artist family can take **every** embodiment; the image wrongly splits them three ways |
| [02 Canonical artist atlas](pure/concepts/02-artist-atlas.jpg) | The grid: 3 families × 7 embodiments; EDO EDO BOY as Solo, Trio and Quad | The faces are placeholders, not the approved likenesses: T.E.H.O. B9 is Daniel, Stuttr and EDO EDO BOY keep their artist-card looks, and the Trio and Quad are the canon performers. Build the real atlas from approved images. Its labels Brick-form, Fashion, Architectural and Energy are accepted as aliases of `brick-built`, `seamless-threads`, `aim-b5r-facade` and `energy-paw`. Public wording for the brick look is "brick-built", not a toy brand |
| [03 Visual interface](pure/concepts/03-visual-interface.jpg) | The future screen. **Parked until the CLI is proven** | The "PASSED" badges, the $50 budget and $4.20 spend are mock-ups; the approved cap is $1. G.A.T.E.S. is mis-expanded again, and there is no "8-phase" Dance8 validation. Pure AI v1 checks a chord loop, not a key; a real screen shows only results the CLI actually produced |

## The approved live test ($1 total)

Approved by the owner on 2 Dec 2026: at most one live call per provider,
$1 in total. Run it on your own machine, where your keys live. Never paste a
key into a chat. Model ids and prices were checked against the official
pages on 2026-12-03.

```bash
export PURE_ALLOW_PAID=true PURE_MONTHLY_CAP_USD=1
# keys already set in your shell: ANTHROPIC_API_KEY, OPENAI_API_KEY, GEMINI_API_KEY
npm run pure -- status
npm run pure -- spec "EDO EDO BOY and the Trio in Lagos, 1935" --artist edo --ref "Fela Kuti" --provider claude
npm run pure -- spec "EDO EDO BOY and the Trio in Lagos, 1935" --artist edo --ref "Fela Kuti" --provider openai
npm run pure -- spec "EDO EDO BOY and the Trio in Lagos, 1935" --artist edo --ref "Fela Kuti" --provider gemini
npm run pure -- status
unset PURE_ALLOW_PAID PURE_MONTHLY_CAP_USD
```

The cap is enforced across the month by the ledger, so the three calls
together cannot pass $1. Each worst case is a few cents. A failed call is not
retried and keeps its reservation; report it rather than re-running it.

## Manual-bridge demo (3 Dec 2026)

`docs/pure/bridge-demo/` holds three prompts generated by `npm run pure --
prompt`, one per artist family, each with its `.request.json`. **No reply has
been imported from any AI app yet.** The only imported replies so far are the
hand-written fixtures in `tests/pure/fixtures.ts`, which test the checks and
are not AI output. To run the demo for real: paste a prompt into ChatGPT,
Claude or Gemini, save the JSON reply, then run the `import` command printed at
the top of that prompt file.

The registry fields still waiting for you are listed, with questions and
recordings, in [pure/ARTIST_QUESTIONS.md](pure/ARTIST_QUESTIONS.md).
