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

Four concept images (latest round, 3 Dec 2026) in `docs/pure/concepts/`.
They are illustrations, not approved visual canon. Where an image and this
page or the code disagree, this page and the code win. The first round's
corrections (the G.A.T.E.S. expansion, KIRTLED as an instrument, every family
taking all seven looks) are now right in the images.

| Image | Use it for | Still wrong or unconfirmed |
|---|---|---|
| [01 Artist canon atlas](pure/concepts/01-artist-canon-atlas.jpg) | The grid: 3 families × all 7 looks; the canon rules box (variants are not new artists; KIRTLED is the triadic instrument, not an identity system) | **Likenesses not yet approved.** Confirm the T.E.H.O. B9 row is you. EDO EDO BOY is drawn almost exactly like Stuttr (locs, glasses); canon D8-24 keeps them separate characters, so EDO needs a distinct look. The Trio and Quad members aren't shown. The taglines ("Vocalist · Producer · Visionary", "MC · Beat Architect · Signalist", "cultural futurism") are not in the registry; T.E.H.O. B9's style is still open (see [pure/ARTIST_QUESTIONS.md](pure/ARTIST_QUESTIONS.md)). The brick look is now voxel-style, which suits the public name "brick-built". |
| [02 Integration system](pure/concepts/02-integration-system.jpg) | The long-term picture: Pure AI between the three providers and the domains, with human approval, the budget governor and the manual bridge | G.A.T.E.S. letters are right, but the one-line meanings under them (memory, modeling, execution, "the integrated OS") aren't defined in canon. **It is wider than v1:** v1 is a music-spec library and CLI, not an OS; there is no SBI, AIM or PropOps8 workspace, no automatic model routing (you pick the provider), no "Pure v2", and the stages are reduce, recombine, validate, not consult and deploy. KIRTLED is implemented in code (`lib/dance8/harmony`), not "conceptual". The manual bridge means pasting a prompt into a subscription app and importing the reply. |
| [03 Command center](pure/concepts/03-command-center.jpg) | The future screen. **Parked until the CLI is proven** | The anomalies (orbs 4, 8, 12), 95% health and confidence, evidence 12, workflows 5 and items 48 are invented. GOV-01 and GOV-17 allow mock values only when each is labelled; the small "reference only" tag covers one panel. The cap is shown as $1 "per session or operation": the real default is **$0**, and the approved $1 is a **monthly total** for the one live test. Human approval is drawn switched off; paid calls need explicit approval. "Awaiting live test" is accurate. |
| [04 Artist matrix v2.1](pure/concepts/04-artist-matrix-v2-1.jpg) | The approved roster layout (owner, 3 Dec 2026): 3 families × 7 embodiments; T.E.H.O. B9; Stuttr with E.D.O. Sovereign and White Sovereign as dancers only; EDO EDO BOY with NIKA, IARA, MEI and SOL. ZĀRIYÀ, pending in the image, has since joined T.E.H.O. B9's `duo` | **Likenesses still not approved.** Stuttr's own Human cell shows a different person (blonde); Stuttr is the locs, goatee and gold-rimmed glasses look. EDO EDO BOY's row drifts back toward Stuttr's look (locs, glasses), against D8-24. The four EDO members share identical humanoid, brick and building cells, which is fine as placeholders. The one-line meanings for AIM, EDO, Triadic and Genome in the integration box are not defined in canon. |
| [05 Artist matrix v2.2](pure/concepts/05-artist-matrix-v2-2.jpg) | The current reference: 3 families, 7 embodiments, 10 presences, all confirmed. Roster as approved then (ZĀRIYÀ has since moved to Stuttr's `duo`, owner, 3 Dec 2026), both Sovereigns dancers only, EDO EDO BOY with NIKA, IARA, MEI and SOL. Fixed from v2.1: header, ZĀRIYÀ's row, Stuttr's Human cell, distinct brick and building cells for the four EDO members, G.A.T.E.S. spelled out, integration meanings removed, footer | **Likenesses still not approved.** The T.E.H.O. B9 row is drawn as Stuttr: T.E.H.O. B9 is Daniel (full beard, flat leather cap, AIM-B5R black leather), and the locs, goatee and clear gold-rimmed glasses belong to Stuttr alone. So the two rows are near-identical (same face, locs and glasses in Human, Cybernetic, Brick and Fashion); E.D.O. Sovereign's Human and Cybernetic cells also look like Stuttr; EDO EDO BOY's character sheet (short twists, geometric gold face marking, no glasses) is the reference for his row. Almost every Humanoid cell is the same white mask with gold headphones, including the four EDO members. ZĀRIYÀ is misspelled: "ZĀRIYÂ" in the row label and "ZĀRIYĀ" in the canon rules. The colour line in the development panel ("white / silver / cyan / amber") is new and not in canon. |
| [06 Artist matrix v2.3](pure/concepts/06-artist-matrix-v2-3.jpg) | Superseded by v2.4. Matches the registry: T.E.H.O. B9 solo; Stuttr with ZĀRIYÀ in the duo and both Sovereigns; EDO EDO BOY with NIKA, IARA, MEI and SOL. Fixed from v2.2: T.E.H.O. B9's Human cell is Daniel (beanie, glasses, beard), ZĀRIYÀ spelled correctly and moved under Stuttr, EDO EDO BOY has short twists and no glasses, NIKA has brown curls, every Humanoid head is different, the colour line is gone | **Likenesses still not approved.** T.E.H.O. B9's Cybernetic and Fashion cells go back to long locs. ZĀRIYÀ's Fashion cell is a bearded man in glasses (a Stuttr copy), and her Human cell lacks the platinum undercut her Brick cell has. The "(Dancer only)" labels are gone from the Sovereign rows. The canon rules say "All ten artist families" instead of three. The footer "Reference: likenesses pending owner approval" was dropped. "Clean, futuristic" became "clear, futuristic". |
| [07 Artist matrix v2.4](pure/concepts/07-artist-matrix-v2-4.jpg) | Superseded by v2.5. Matches the registry. Fixed from v2.3: T.E.H.O. B9 is the same man (beanie, glasses, beard) in every cell, ZĀRIYÀ has her platinum undercut in Human and Cybernetic, "(Dancer only)" is back on both Sovereigns, the canon rule says three families, "clean, futuristic" and the footer are restored | **Likenesses still not approved.** One cell is still wrong: ZĀRIYÀ's Fashion cell shows a bearded man with locs. Small: E.D.O. Sovereign's Brick cell wears Stuttr-style glasses, and T.E.H.O. B9's Energy figure has long flowing hair. |
| [08 Artist matrix v2.5](pure/concepts/08-artist-matrix-v2-5.jpg) | **The approved reference.** Matches the registry: T.E.H.O. B9 solo; Stuttr with ZĀRIYÀ in the duo and E.D.O. Sovereign and White Sovereign as dancers only; EDO EDO BOY with NIKA, IARA, MEI and SOL. Fixed from v2.4: ZĀRIYÀ's Fashion cell, no glasses on E.D.O. Sovereign's Brick cell, T.E.H.O. B9's Energy figure in beanie and beard | No open corrections. **Approved by the owner, 3 Dec 2026**, likenesses included. This is the canonical artist reference; the image's footer still reads "pending owner approval" because it was drawn before the approval. |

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
prompt`, one per artist family, each with its `.request.json`.

**One real round trip is done (EDO EDO BOY and the Trio, Lagos 1935).** The
prompt was answered by Claude in the claude.ai chat, the subscription-app
route the bridge is built for, and imported with `--request`:

| File | What it is |
|---|---|
| `edo-trio-lagos-1935.reply.claude-chat.json` | The reply as Claude wrote it in the chat (not hand-edited after) |
| `edo-trio-lagos-1935.record.json` | The import record: evidence `canonical`, all four checks passed |
| `edo-trio-lagos-1935.suno.txt` | The Suno paste block from `export --to suno` |
| `edo-trio-lagos-1935.dance8.json` | The Dance8 reference from `export --to dance8` (not timed to audio; no performance ran) |

The T.E.H.O. B9 and Stuttr prompts have not been answered yet. The test
fixtures in `tests/pure/fixtures.ts` are hand-written and are not AI output.

The artist decisions are recorded in [pure/ARTIST_QUESTIONS.md](pure/ARTIST_QUESTIONS.md).
