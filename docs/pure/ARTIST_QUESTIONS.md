# Pure AI: what the artist registry still needs

`canon/pure/artists.json` holds exactly three families. Three fields are still
marked TODO, and `npm run pure -- status` lists them as "waiting for Daniel".
Nothing below is filled in until you answer. No voice characteristic is
guessed or locked.

## Missing fields

| Family | Field | Now |
|---|---|---|
| T.E.H.O. B9 | `voice` | TODO |
| T.E.H.O. B9 | `style` | TODO |
| Stuttr | `voice` | TODO (from the private approved voice map) |

Two existing values are worth confirming too: Stuttr's `style` reads
"Stutter-flow rap", and T.E.H.O. B9 has no `sources` yet.

## Questions for T.E.H.O. B9 (you)

1. **Style:** name up to three genres or traditions you perform in, and whether you rap, sing, speak, or mix them.
2. **Languages:** which languages do you perform in yourself?
3. **The name:** what does T.E.H.O. B9 stand for, if it's an acronym? (Used only in the `about` line.)
4. **Voice use:** may Pure AI ever produce audio in your own voice (a voice model)? Yes, no, or decide later. Until you say yes, the answer is no.

## Recordings for T.E.H.O. B9 (to measure, not to describe from memory)

Dry vocals only (no music, no effects), WAV, 30 to 60 seconds each:

1. A slow slide from your lowest comfortable note to your highest.
2. One sung verse at your normal strength.
3. One spoken passage, as you'd speak on a track.

These give a measured range and register. Keep them in your private media
store; the repo records only where they live and what was measured.

## Questions for Stuttr

1. **Voice:** which entry in the private approved voice map is Stuttr's? Earlier notes say it came from the lead vocal of EDO The Legacy; confirm or correct.
2. **Reference:** which approved recording (for example the EDO The Legacy master or its vocal stem) should Stuttr's range be measured from?
3. **Style:** is "Stutter-flow rap" the right one-line description?

When you answer, the three fields are filled from your words and the
measurements, and `status` stops listing them.
