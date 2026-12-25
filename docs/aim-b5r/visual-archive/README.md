# AIM-B5R visual archive

Documentation track, separate from the Kern/Fresno Phase 1 evidence work.
Nothing in this folder is evidence about a parcel, building, system or investment.

| File | What it is |
|---|---|
| `AIM_B5R_Image_Concept_Register_v0.1_original.csv` | The owner's register as received (2026-10-09), unchanged. |
| `AIM_B5R_Image_Concept_Register_v0.2.csv` | Same schema, asset columns filled where images exist; three proposed families added (LET-01, WEAR-01, MED-01) pending owner approval. |
| `image_register.csv` | One row per image (AIMV-001...): concept, cross-tags, what it visibly shows, flags, SHA-256, size, upload filename. |
| `excluded_uploads.csv` | Uploads that are byte-identical duplicates or not concept imagery (product QA screenshots). |
| `AIM_B5R_Visual_Concept_Sheets_v0.1.pdf` | One illustrated page per concept family, including families with no images yet. |
| `tools/` | The scripts that produced the registers and sheets (re-runnable). |

## Image files

The original images are **not committed** (about 186 MB). They live in the
`AIM-B5R_Visual_Archive` folder set (one folder per concept, files renamed
`AIMV-nnn_<concept>.png`, bytes unchanged). Check any copy against
`image_register.csv` with `shasum -a 256`.

## States

Release: `UNMATCHED_ASSET → INGESTED → TAGGED → REVIEWED → APPROVED_FOR_PRESENTATION`.
All indexed images are `TAGGED`; none is reviewed or approved yet.
Technical: everything is `CONCEPT` except the three Fresno portal screenshots
(`REQUIRES_VALIDATION`, provisional; no parcel was selected in them).

134 images are indexed:

- AIMV-001 to 046: received 7 to 9 Oct.
- AIMV-047 to 072: received 11 Oct, daytime. Triadic Planet boards, EDO robots,
  Dance8, Stuttr, Seamless Threads, and the Chronolayer and Adaptive Reuse
  posters.
- AIMV-073 to 083: received 11 Oct, evening. Dance8 and State8 UI sheets, the
  pattern dimension system, Stuttr Spies, and two AIM-B5R / Dance8 / Stuttr
  triptychs.
- AIMV-084 to 089: received 11 Oct, 18:21 (final revision layer). Three earlier
  AIM-B5R drafts, plus STUTTR sheets 01 to 03, which are pages 4 to 6 of the
  poster PDF v1.
- AIMV-090 to 100: received 6 Nov. The Context & Dignity Engine's four-site
  board (AIMV-090, canon B5R-52), the seven figures from the Façade
  Intelligence System pack (AIMV-091 to 097), and three Dance8 concepts: a
  neon-dojo robot with nunchaku, still and ten-second contact sheet (AIMV-098,
  099), and a skate-breakdance crew on a gold plaza (AIMV-100). Added with
  `python3 tools/inventory.py --append <uploads folder> .`, which keeps every
  row already here; JPEGs keep their `.jpg` name.
- AIMV-101 and 102: received 11 Nov. The AIM-OCULAR boards: the Ocular
  Intelligence OS board (AIMV-101) and DTLA Test Cell 01 (AIMV-102). As drawn
  they stop on GOV-29 (a Tenant Eye that tracks behaviour and risk) and B5R-39
  (screens across a historic façade); the full check is
  `docs/aim-b5r/AIM_OCULAR.md`. Rows already in the register are skipped by
  `--append`, so earlier uploads need not be present.
- AIMV-103 to 106: received 13 Nov. Four Dance8 virtual-facility boards
  (MED-01, outside AIM-B5R scope): facility value and workflow (103), the hall
  and album media wall (104), and two Skid Row building boards (105, 106). 103
  and 104 can guide the fictional set once fixed; 105 and 106 present a real
  building with an AIM-B5R core, a street number and, on 106, the owner's
  residence, so they are reference for rooms only; the owner approved
  regenerated versions on 13 Nov. The check is in
  `docs/DANCE8_SERIES.md`.
- AIMV-107 to 110: received 15 Nov. The Dance8 Ocular Director study's
  images (MED-01): the nine-cell camera-grid keyframe (107), its animated 1 to
  3 to 9 to 1 loop, the archive's first GIF (108), the system board (109) and
  the one-path, five-camera poster (110). Fiction about a music video's
  cameras, not building surveillance. The check is in
  `docs/DANCE8_OCULAR_DIRECTOR.md`.
- AIMV-111 to 116: received 17 Nov. Six contact sheets of the EDO Fusion
  "six cinematic worlds" (MED-01), a ChatGPT proposal: the forge, the four
  singers, the Kirtled instrument, the van on 8th, the building that dances
  and the finale. Concept art: the instrument breaks D8-21, the hub mark is
  not the AIM logo, and the building and route are fictional sets only. Four
  crew cards came with them (EDO EDO BOY, NIKA NIKA, MEI MEI, SOL SOL); like
  the trio's cards (D8-22) they stay with the owner and are not registered.
  The check is in `docs/DANCE8_SERIES.md`.
- AIMV-117 to 130: received 25 Dec. AIM-B5R robotics and civic boards: the
  Democratic Garden (117), Eon Lab (118), Urban Mining (119), the Aero
  inspection dock (120), Mobility Fabric (121), Flex Courtyard (122), the OVO
  service core (123) and a screenshot of a ChatGPT OVO diagram (124), and the
  Sky-Slot (125, 128, 130) and Roseline (126, 127, 129) concept studies. Robot
  names Mover, Aero and OVO are not agreed IDs (ROB-02); the Eon Lab drone pad
  conflicts with LET-03; the Roseline boards use Pasadena City College's name.
  Two "GATES Atlas of Adaptive Intelligence" portfolio mock-ups came with them;
  they carry a résumé card and stay with the owner, unregistered. The check is
  in `docs/aim-b5r/ROBOTICS_CIVIC_BOARDS.md`.
- AIMV-131 to 134: received 25 Dec, second batch. Four digital-twin plates:
  building intelligence LOD 2 to 3 (131), democratic space twin (132), Eon Lab
  twin (133) and DTLA district intelligence LOD 0 to 1 (134). All carry
  "concept / simulated data, not live"; 134 still labels geometry "surveyed".
  Same check document.

Duplicates and derivatives:

- Re-uploads of AIMV-004 to 006, AIMV-070, 071 and 072 are listed as
  duplicates.
- AIMV-081 is a phone crop of AIMV-077.
- The Context & Dignity board in its zip is a byte-identical copy of AIMV-090.
- AIMV-099 is frames of a ten-second video of the AIMV-098 figure; the video
  itself was not supplied.

The concept sheets PDF still covers AIMV-001 to 046 only.

## Poster sets (PDF, not committed)

| File | SHA-256 (first 12) | Pages | Status |
|---|---|---|---|
| `AIM_B5R_ChronoLayer_Color_Governed_Poster_Set_v0.2.pdf` | 33a0533359e5 | 3 (rendering grammar; colour governance; VisionNode / chronology) | **Reference set for AIM-B5R visuals.** Uses Intelligence OS v3.2's exact hex values, gives neutral timelines, and labels the old "photo" as illustrative art with capture time N/A |
| `AIM_ChronoLayer_Dance8_Stuttr_Full_Poster_Set_v1.pdf` | 092c5758e65d | 6 (Dance8 01 to 03, STUTTR 01 to 03) | Concept set; one fix needed (below) |

The v0.2 set supersedes AIMV-070, 071, 072 and 084 to 086 for any external
use. Keep those drafts archived. Their open flags are listed in
`image_register.csv`:

- invented "LIVE" numbers
- "MEASURED / POINT CLOUD" labels with no survey
- rainbow phase bars
- hex values that differ from v3.2

Fix these flags before any external use:

- **Poster PDF v1 (all six sheets).** Each sheet's legend reads "AIM OS v3.2
  colour contract: cyan on-plan, magenta exposure". But the sheets use magenta
  for voices, rhythm, performers and decision cells. Under v0.2's own rule this
  is "cinematic colour in LOUD media", so give these sheets a media legend
  instead, for example:
  - cyan: voice / signal
  - magenta: performance / motion
  - gold: material / stage light
  - "not the AIM diagnostic contract"
- **STUTTR sheets.**
  - The "eight-voice projector" lists 6 voices.
  - The voice roles differ from AIMV-079.
  - The mission has 5 beats, while other sheets show 6 chapters.
- **Dance8 sheets.**
  - Sheet 01 still shows placeholder "MODEL 01 to 08" figures, not the eight
    performers.
  - "Pose blend" isn't built yet. The repo's Dance8 runtime has the audio
    clock, signal frames, clip choice and transitions.
- **Earlier sheets.**
  - AIMV-079 and AIMV-080 disagree on Stuttr Spies episode 2 to 6 titles, a
    chapter time and clip lengths.
  - AIMV-077 has the "PATTEER" typo.
  - AIMV-078 repeats performer label P06.

## Design rules

- **Colour (settled by the owner's Color-Governed v0.2 set).**
  - AIM-B5R and PropOps8 diagnostic boards use Intelligence OS v3.2 exactly:
    navy #1B243D, slate #5C6478, cool gray #E9EBEF, cyan #3DDCE8 (on-plan),
    magenta #E92AD6 (loss/exposure) and magenta light #C21FB0.
  - Colour is never a phase code.
  - Entertainment (Dance8, STUTTR) may use cinematic colour, with no
    fabricated data, and says so in its legend.

Proposed (owner decides; not yet adopted):

- **"1D-8D" means the pattern ladder only** (line, grid, volume, time,
  branching, multisensory, semantic, meta-system). Time scales use their names:
  micro, beat, bar, phrase, section, scene, chapter, set. Define them in beats
  and bars, not seconds, as the Dance8 code already does.
- **One meaning per brand name.** Stuttr is the AI music and audiobook project.
  The triptychs (AIMV-082 to 084) also use it for smart urban infrastructure. The
  new poster PDF v1 already fixes this: STUTTR is a character and spy/music
  world.
- **One Stuttr Spies series bible** holds episode titles, chapter times and clip
  lists. Every sheet copies from it.

## Rules carried from the Visual Concept Atlas v0.1

- Every accessible image is indexed once; duplicates and derivatives link to the original.
- Missing files are recorded as missing, never invented. EVID-01, OPS-02 and OPS-04 have no images yet. OPS-01, OPS-03, OPS-05 and DES-02 appear only as cross-tags.
- Illustrative numbers in renders (e.g. the L.E.T. dashboards) are never presented as results.
- An approved image is not an approved building, parcel, engineering system or investment.
