# KIRTLED split screen

Turns one dancer's four Kling clips and a song into a split-screen video: the clips on the left, retimed to the song; on the right, a wireframe dancer drawn from her tracked joints; pad triangles lit only where a foot or hand is planted.

It is an offline preview tool. It renders footage and decides nothing the Dance8 engine owns. Every timing number comes from the stems, and every joint comes from the tracker or from a hand key written in the take file. The render report lists every hand key that was used.

## How it times the dance

- **Joints:** smoothed with a 9-frame Savitzky–Golay filter (`smoothing_frames`), which removes tracker jitter without lagging the movement.

- **Beat:** a constant-tempo grid fitted to the drum stem's onsets. The downbeat comes from kick energy, unless the take file sets `downbeat_phase` (it must say why).
- **Clips:** played in order and looped, each stretched to `beats_per_clip` beats. Each dip (lowest hip point in a clip) and each rise between dips is pinned to the nearest beat. A pin that would play the clip slower than 0.6× or faster than 1.6× is dropped.
- **Pauses:** silences of at least `pause_min_s` in the lead-vocal stem slow the dancer to `pause_speed`, easing in and out over 0.12 s.
- **Ends:** she holds her first frame until the first downbeat and her last frame after the last whole clip.

## Setup (once)

```bash
python3 -m pip install numpy scipy opencv-python librosa ultralytics
```

You also need ffmpeg and the pose model `yolo11m-pose.pt` from the ultralytics/assets GitHub release v8.3.0. Check its sha256 is `29b17eaf3a3117cbea906090dbedf9159f7c6a49db58ec8b99ed2dfde1cf6eb2`. Keep it in `~/StuttrLibrary/models/`, not in the repo.

## One dancer, one song

1. **Folder.** Copy `takes/siren-edo-the-legacy.json` into the take folder as `take.json`. Put the clips, the song and a `stems/` folder beside it, named as the take file says. Paths in the take file are relative to it.
2. **Analyse the song:**
   ```bash
   python3 -I scripts/dance8/kirtled_split/kirtled_split.py analyse ~/StuttrLibrary/edo/dance8/kirtled/siren-edo-the-legacy/take.json
   ```
   It prints the BPM, the downbeat and the number of vocal pauses.
3. **Track her joints:**
   ```bash
   python3 -I scripts/dance8/kirtled_split/kirtled_split.py track ~/StuttrLibrary/edo/dance8/kirtled/siren-edo-the-legacy/take.json ~/StuttrLibrary/models/yolo11m-pose.pt
   ```
4. **Proof the tracking:**
   ```bash
   python3 -I scripts/dance8/kirtled_split/kirtled_split.py proof ~/StuttrLibrary/edo/dance8/kirtled/siren-edo-the-legacy/take.json
   ```
   Open `work/proof.jpg`. Cyan is her left side, green her right. If a limb is crossed or collapsed, add a `hand_keys` entry: the clip, the frame range to cover, the joints read off the frame (source pixels), and why. Then run `rekey` in place of `track`, which applies the keys without re-tracking.
5. **Trace the pad's real cells** (once per set):
   ```bash
   python3 -I scripts/dance8/kirtled_split/kirtled_split.py cells ~/StuttrLibrary/edo/dance8/kirtled/siren-edo-the-legacy/take.json
   ```
   Open `work/cells.jpg`: each coloured patch is one cell between the pad's own lines. The glow fills exactly these cells, so it never spills onto a neighbour.
6. **Render:**
   ```bash
   python3 -I scripts/dance8/kirtled_split/kirtled_split.py render ~/StuttrLibrary/edo/dance8/kirtled/siren-edo-the-legacy/take.json
   ```
   Add a start and end time in seconds (for example `0 24`) for a quick test. The finished run writes `work/render_report.json`: how many dips there are, how close they land to the beat, and the hand keys used.

## Glow on contact (`glow`, `glowcheck`)

`glow <take.json> <clip number>` lights a pad cell the frame a foot or hand lands on it and turns it
off the frame the limb lifts. Hard on, hard off: the glow never fades, never slides to the next cell,
and a limb that moves to a new cell starts a new contact. A lit cell's own lines are brightened
toward gold and its inside gets a light gold fill; nothing else is dimmed or lit. **Pad lock:** the
pad and its rails (the pad outline grown `glow.zone_grow_px`, feathered) are replaced in every clip by
one reference picture of the empty pad, taken from `glow.reference_clip` (clip 1 saves
`work/pad_reference.npy`; run clip 1 first), so the instrument looks identical in all four clips.
Nothing outside that zone changes: only the pad area is re-drawn (a transparent-except-changed patch overlaid on the untouched source, one
x264 encode), and the dancer and her reflection are never painted over (the glow uses a plate of the
empty pad to tell pad from dancer).

Contacts come from the tracked joints, but the tracker's ankles jitter in deep lunges, so a take
file can carry a top-level `"contacts"` list that the owner reads off the frames:
`{"clip": 1, "limb": "left_foot", "frames": [first, last], "cell_at": [x, y], "why": "..."}`.
A limb with any key takes its contacts only from its keys. `cell_at` is a source pixel inside the
cell (or `null` for "touches nothing"), so keys survive a re-trace of the pad. Limbs are `left_foot`,
`right_foot`, `left_hand`, `right_hand` (her left and right, not the screen's).

If the pad's colour changes inside a clip (Siren 2 runs orange, magenta, orange), one empty-pad
picture cannot tell pad from dancer, so the tool finds her with a moving plate built from the frames
around each frame. Where the swing is mild her joints also keep a core mask so a still boot is never
taken for pad; where it is strong (`glow.core_max_drift`) a little of her pink pad light can show as a
soft halo. The report says `palette_shifts`. A lit cell the dancer stands on almost completely (under 15% of it visible) is
counted as covered and not measured. A hard cut inside a clip (Siren 4 at frame 56) is keyed like
any other change of cell.

`glowcheck <take.json> <clip number>` proves the result: same frame count, size and rate; off the
pad no more change than a plain re-encode of the source; on the pad every cell equals the reference
instrument except exactly on the frames `work/glow_clip<N>.json` lists, where it is brighter. It exits non-zero on any failure.
Tunables live under `"glow"` in the take file (see `GLOW_DEFAULTS`).

## A new dancer or a new pad

- **Same set and camera:** copy the take file, change the clips, song, stems and hand keys.
- **New pad or camera:** retrace the pad corners from an empty-pad frame (median of a few frames from each clip). `pad_cells` builds the triangles from the corners.

## Limits

- Four clips of 121 frames at 24 fps (5 s each) and one dancer per clip.
- The tracker struggles with deep side lunges and crossed limbs. That is what hand keys are for; never hide a wrong joint.
- Kling decides what the pad and lighting do in the clips. This tool only adds the glow.

## Split-screen render

`render` shows the Siren clip (already carrying its baked glow, no second glow is drawn on it unless
`render.left_glow` is true) beside a mesh-body wireframe figure drawn from the tracked joints. The
right-hand cells light from the same keyed contacts as the glow clips (`work/glow_clip<N>.json`, copied
next to the take), hard on and off. Joints are smoothed per continuous run (`render.smooth_frames`,
default 9) and the figure is nudged (at most `render.lock_max_px`, default 30 px) so a planted sole lands
inside its lit cell. It is an approximation of the Kling wireframe look, not those clips.

### Overlay mode (default, `glow.overlay`)

v2's pad lock repainted the whole pad zone and could erase boots and keep her pink light as a halo, so
overlay mode replaces it: the source pixels are never touched except inside a lit cell, and there the
cell's own lines go gold and a gold fill is added, behind a per-frame person matte (YOLO segmentation
plus her joints, grown `glow.matte_grow_px`). Set `"overlay": false` for the old pad lock. `glowcheck`
then compares against the source itself. Where a boot covers most of a cell, only the visible part lights.
