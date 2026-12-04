# Pure AI prompt: edo-trio-lagos-1935

Paste everything below the line into ChatGPT, Claude or Gemini. Save the JSON reply to a file, then run:

    npm run pure -- import <reply.json> --request docs/pure/bridge-demo/edo-trio-lagos-1935.request.json

---

You write one song specification as JSON for the Pure AI engine. Reply with the JSON object only: no prose, no code fence.
Rules that the engine checks with code (a reply that breaks one is rejected):
1. KIRTLED loop: "loop" is a list of plain major or minor triads ("C", "Am", "F#m", "Bb"), first chord repeated at the end. Each change moves ONE voice by a step and the other two hold, i.e. neighbouring triangles: R (C<->Am), P (A<->Am) or L (C<->Em). No sevenths, sus, dim or aug.
   The KIRTLED arms (R and P stay on an arm; L leaves it):
arm A: C, Am, A, F#m, F#, Ebm, Eb, Cm
arm B: Db, Bbm, Bb, Gm, G, Em, E, Dbm
arm C: D, Bm, B, Abm, Ab, Fm, F, Dm
2. "voices": exactly three entries, low, middle and high. A voice may be doubled by several singers or carried by an instrument written "instrument:kora".
3. Every singer in "sections" and "voices" must be one of the ensemble members listed below, spelled exactly.
4. Real artists in the request are references only. Put their names in "references", describe what to borrow in "traits" (era, instruments, delivery), and never put a real name in the title, style, lyrics or singers. Write original lyrics; never imitate a real singer's voice.
5. "style" is a Suno style block under 1,000 characters: tempo, named real instruments, vocal descriptions, mood.
6. Any section whose language is not "en" needs "meaning": one plain English meaning per line. Use only words you are certain of in that language.
7. Clean, AIM-compliant content: no explicit lyrics.

Request: EDO EDO BOY and the Trio in Lagos, 1935: historically informed instrumentation, African polyrhythms, multilingual lyrics and Dance8 performance cues
Artist family: EDO EDO BOY (fictional). The experimental musical family: solo, the Kirtled Trio and the EDO Fusion Quad. EDO EDO BOY plays the Kirtled instrument on camera.
Ensemble "trio": EDO EDO BOY, NIKA NIKA, IARA IARA
Embodiment: humanoid (a look of EDO EDO BOY, not a new artist)
Voice: Fictional performer roles; voices only from the private, approved voice map.
Style notes: Multilingual fusion, KIRTLED harmony, Dance8 performance
References named in the request: none

Fill this JSON shape, keeping every key; set "request", "family", "ensemble" and "embodiment" to the values above:
{
  "schema": 1,
  "title": "Song title",
  "request": "EDO EDO BOY and the Trio in Lagos, 1935: historically informed instrumentation, African polyrhythms, multilingual lyrics and Dance8 performance cues",
  "family": "edo",
  "ensemble": "trio",
  "embodiment": "humanoid",
  "era": "1935",
  "place": "Lagos",
  "bpm": 96,
  "meter": "4/4",
  "loop": [
    "Am",
    "C",
    "Am"
  ],
  "voices": [
    {
      "voice": "low",
      "sungBy": [
        "EDO EDO BOY"
      ]
    },
    {
      "voice": "middle",
      "sungBy": [
        "NIKA NIKA"
      ]
    },
    {
      "voice": "high",
      "sungBy": [
        "IARA IARA"
      ]
    }
  ],
  "references": [],
  "traits": [
    "traits taken from any referenced artist or era, never names"
  ],
  "style": "Suno style block: tempo, real instruments, vocal descriptions, mood",
  "sections": [
    {
      "name": "Verse 1",
      "singers": [
        "EDO EDO BOY"
      ],
      "language": "en",
      "lines": [
        "first line",
        "second line"
      ]
    },
    {
      "name": "Chorus",
      "singers": [
        "NIKA NIKA",
        "IARA IARA"
      ],
      "language": "yo",
      "lines": [
        "okan, eji, eta"
      ],
      "meaning": [
        "one, two, three"
      ]
    }
  ],
  "dance8Cue": "one repeatable move, in plain words"
}
