"""KIRTLED split screen: one dancer's Kling clips, retimed to a song, beside a
wireframe dancer drawn from her tracked joints, with pad cells lit on contact.

Offline: models are local files, nothing is uploaded or paid for. A preview
tool: it renders footage; it is not the Dance8 runtime and decides nothing
the engine owns. Every timing number comes from the stems (beats from the
drum stem, pauses from the lead-vocal stem) and every joint from the tracker
or from a hand key written in the take file, which the output records.

Needs Python 3 with numpy, scipy, opencv-python, librosa and ultralytics,
ffmpeg on the path, and yolo11m-pose.pt (ultralytics/assets release v8.3.0,
sha256 29b17eaf3a3117cbea906090dbedf9159f7c6a49db58ec8b99ed2dfde1cf6eb2).

usage:
  python3 -I scripts/dance8/kirtled_split/kirtled_split.py analyse <take.json>
  python3 -I scripts/dance8/kirtled_split/kirtled_split.py track   <take.json> <yolo11m-pose.pt>
  python3 -I scripts/dance8/kirtled_split/kirtled_split.py proof   <take.json>
  python3 -I scripts/dance8/kirtled_split/kirtled_split.py cells   <take.json>
  python3 -I scripts/dance8/kirtled_split/kirtled_split.py render  <take.json> [start end]

Paths in the take file are relative to the take file. Work files go in its
"work" folder; the video goes to "output". See README.md.
"""
import warnings, json, os, subprocess, sys
import numpy as np

COCO = 17
L_SH, R_SH, L_EL, R_EL, L_WR, R_WR, L_HIP, R_HIP, L_KN, R_KN, L_AN, R_AN = 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16
JOINT = {"r_elbow": R_EL, "r_wrist": R_WR, "r_knee": R_KN, "r_ankle": R_AN,
         "l_elbow": L_EL, "l_wrist": L_WR, "l_knee": L_KN, "l_ankle": L_AN}


# ---------------------------------------------------------------- take file
def load_take(path):
    take = json.load(open(path))
    base = os.path.dirname(os.path.abspath(path))
    rel = lambda p: p if os.path.isabs(p) else os.path.normpath(os.path.join(base, p))
    take["clips"] = [rel(c) for c in take["clips"]]
    for k in ("song", "drums_stem", "vocal_stem", "work", "output"):
        take[k] = rel(take[k])
    os.makedirs(take["work"], exist_ok=True)
    os.makedirs(os.path.dirname(take["output"]), exist_ok=True)
    return take


def wpath(take, name):
    return os.path.join(take["work"], name)


# ------------------------------------------------------------ pure helpers
def beat_grid(onset_env, times, duration, ibi_lo, ibi_hi, after=0.0, step=2e-5):
    """Constant-tempo grid fitted to an onset envelope: the beat period whose
    phase coherence is highest, and its phase. Returns (ibi, grid, coherence)."""
    m = times > after
    env, t = onset_env[m], times[m]
    cand = np.arange(ibi_lo, ibi_hi, step)
    z = np.array([(env * np.exp(2j * np.pi * t / i)).sum() / env.sum() for i in cand])
    k = int(np.argmax(np.abs(z)))
    ibi = float(cand[k])
    t0 = float(((np.angle(z[k]) / (2 * np.pi)) * ibi) % ibi)
    return ibi, np.arange(t0, duration, ibi), float(abs(z[k]))


def vocal_pauses(db, times, below_peak_db, merge_s, min_seg_s, min_gap_s):
    """Silences of at least min_gap_s between voiced stretches of a vocal stem."""
    on = db > db.max() - below_peak_db
    segs, s = [], None
    for i, o in enumerate(on):
        if o and s is None: s = times[i]
        if not o and s is not None: segs.append([s, times[i]]); s = None
    if s is not None: segs.append([s, times[-1]])
    merged = []
    for a, b in segs:
        if merged and a - merged[-1][1] < merge_s: merged[-1][1] = b
        else: merged.append([a, b])
    merged = [x for x in merged if x[1] - x[0] >= min_seg_s]
    return [(float(merged[i][1]), float(merged[i + 1][0])) for i in range(len(merged) - 1)
            if merged[i + 1][0] - merged[i][1] >= min_gap_s]


def plan_segments(grid, first_beat, dips, slot_beats, src_dur, ibi, speed=(0.6, 1.6)):
    """Loop the clips over the grid, slot_beats per clip. Each dip (source
    seconds) is pinned to the beat nearest its evenly stretched position; an
    anchor that would push playback outside the speed bounds is dropped."""
    segs, b = [], first_beat
    while True:
        for c in range(len(dips)):
            if b + slot_beats >= len(grid): return segs
            ts, te = float(grid[b]), float(grid[b + slot_beats])
            inner = grid[b + 1:b + slot_beats]
            anchors, last = [(ts, 0.0)], ts
            for s in dips[c]:
                nominal = ts + s * (te - ts) / src_dur
                cand = float(inner[np.argmin(np.abs(inner - nominal))])
                if cand - last > 0.3 * ibi and te - cand > 0.3 * ibi:
                    anchors.append((cand, float(s))); last = cand
            anchors.append((te, src_dur))
            kept = [anchors[0]]
            for a in anchors[1:-1]:
                sp = (a[1] - kept[-1][1]) / (a[0] - kept[-1][0])
                if speed[0] <= sp <= speed[1]: kept.append(a)
            kept.append(anchors[-1])
            segs.append({"t0": ts, "t1": te, "clip": c, "anchors": [list(x) for x in kept]})
            b += slot_beats


def apply_hand_keys(k, keys, frm, to):
    """Overwrite joints with hand keys (interpolated between keys) on frames
    frm..to, blending back into the tracker before the first and after the
    last key. k: (n, 17, 3) array, modified in place."""
    fr = sorted(int(f) for f in keys)
    names = sorted({j for f in keys.values() for j in f})
    for name in names:
        j = JOINT[name]
        pts = np.array([keys[str(f)][name] for f in fr], float)
        for i in range(frm, to + 1):
            hand = np.array([np.interp(i, fr, pts[:, 0]), np.interp(i, fr, pts[:, 1])])
            w = 1.0
            if i < fr[0] and fr[0] > frm: w = 1 - (fr[0] - i) / (fr[0] - frm)
            if i > fr[-1] and to > fr[-1]: w = 1 - (i - fr[-1]) / (to - fr[-1])
            k[i, j, :2] = w * hand + (1 - w) * k[i, j, :2]
            k[i, j, 2] = max(k[i, j, 2], 0.9)
    return k


def pad_cells(pad):
    """Triangle cells for the three-arm pad from its traced corners."""
    lerp = lambda a, b, t: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
    def arm(T0, T1, B0, B1, n):
        tops = [lerp(T0, T1, i / n) for i in range(n + 1)]
        bots = [lerp(B0, B1, i / n) for i in range(n + 1)]
        out = [[B0, T0, bots[1]]]
        for i in range(n):
            out.append([tops[i], tops[i + 1], bots[i + 1]])
            if i + 1 < n: out.append([tops[i + 1], bots[i + 2], bots[i + 1]])
        return out
    L, R, S = pad["left"], pad["right"], pad["stem"]
    cells = arm(L["top_outer"], L["top_inner"], L["bottom_outer"], L["bottom_inner"], pad["arm_divisions"])
    cells += arm(R["top_outer"], R["top_inner"], R["bottom_outer"], R["bottom_inner"], pad["arm_divisions"])
    rows = pad["stem_rows"]
    for i in range(rows):
        a = lerp(S["top_left"], S["bottom_left"], i / rows); b = lerp(S["top_right"], S["bottom_right"], i / rows)
        c = lerp(S["top_left"], S["bottom_left"], (i + 1) / rows); d = lerp(S["top_right"], S["bottom_right"], (i + 1) / rows)
        apex = lerp(a, b, 0.5)
        cells += [[c, d, apex], [a, apex, c], [apex, b, d]]
    cells.append([L["top_inner"], L["bottom_inner"], R["bottom_inner"]])
    outline = [L["bottom_outer"], L["top_outer"], L["top_inner"], R["top_outer"], R["bottom_outer"], R["bottom_inner"],
               S["top_right"], S["bottom_right"], S["bottom_left"], S["top_left"], L["bottom_inner"]]
    return cells, outline


def smooth_joints(k, window):
    """Savitzky-Golay (order 2) per joint coordinate: removes tracker jitter
    without lagging the movement. window is in frames and made odd."""
    from scipy.signal import savgol_filter
    w = max(5, window | 1)
    if len(k) <= w: return k
    sm = k.copy()
    sm[:, :, :2] = savgol_filter(k[:, :, :2], w, 2, axis=0, mode="interp")
    return sm


def trace_cells(plate, outline, v_min=160, s_min=50, min_area=120):
    """The pad's real cells: dark regions enclosed by its bright lines, inside
    the outline, as convex polygons (source pixels)."""
    import cv2
    H, W = plate.shape[:2]
    hsv = cv2.cvtColor(plate, cv2.COLOR_BGR2HSV)
    zone = np.zeros((H, W), np.uint8); cv2.fillPoly(zone, [np.array(outline, np.int32)], 1)
    zone = cv2.dilate(zone, np.ones((9, 9), np.uint8))
    line = ((hsv[..., 2] > v_min) & (hsv[..., 1] > s_min)).astype(np.uint8)
    line = cv2.morphologyEx(line, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(((zone > 0) & (line == 0)).astype(np.uint8), 4)
    cells = []
    for i in range(1, n):
        if st[i, 4] < min_area: continue
        m = (lab == i).astype(np.uint8)
        if (cv2.dilate(m, np.ones((3, 3), np.uint8)) & (1 - zone)).any(): continue
        c, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        cells.append(cv2.approxPolyDP(cv2.convexHull(c[0]), 2.5, True)[:, 0, :].tolist())
    return cells


def cmd_cells(take):
    """Median frame of the clips (the empty pad), then its real cells."""
    import cv2
    fr = []
    for c in take["clips"]:
        cap = cv2.VideoCapture(c)
        for n in range(0, 121, 8):
            cap.set(cv2.CAP_PROP_POS_FRAMES, n); ok, g = cap.read()
            if ok: fr.append(g)
    plate = np.median(np.stack(fr), axis=0).astype(np.uint8)
    cv2.imwrite(wpath(take, "plate.png"), plate)
    _, outline = pad_cells(take["pad"])
    cells = trace_cells(plate, outline)
    json.dump({"cells": cells}, open(wpath(take, "cells.json"), "w"))
    vis = plate.copy()
    for i, c in enumerate(cells):
        cv2.fillPoly(vis, [np.array(c, np.int32)], tuple(int(v) for v in np.random.RandomState(i).randint(60, 255, 3)))
    cv2.imwrite(wpath(take, "cells.jpg"), cv2.addWeighted(vis, 0.6, plate, 0.4, 0))
    print(f"{len(cells)} cells traced; check {wpath(take, 'cells.jpg')}")


# ----------------------------------------------------------------- analyse
def cmd_analyse(take):
    import librosa
    a = take["audio"]; sr = 22050; hop = 128
    dur = librosa.get_duration(path=take["song"])
    d, _ = librosa.load(take["drums_stem"], sr=sr, mono=True)
    env = librosa.onset.onset_strength(y=d, sr=sr, hop_length=hop)
    t = librosa.times_like(env, sr=sr, hop_length=hop)
    ibi, grid, coh = beat_grid(env, t, dur, 60 / a["bpm_max"], 60 / a["bpm_min"], after=a["drums_from_s"])
    if a.get("downbeat_phase") is None:
        low = librosa.onset.onset_strength(y=d, sr=sr, hop_length=hop, fmax=150, n_mels=32)
        val = np.interp(grid, t, low); m = grid > a["drums_from_s"]
        idx = np.arange(len(grid))[m]
        phase = int(np.argmax([val[m][idx % 4 == p].mean() for p in range(4)]))
        source = "kick energy"
    else:
        phase, source = int(a["downbeat_phase"]), "take file"
    v, _ = librosa.load(take["vocal_stem"], sr=sr, mono=True)
    rms = librosa.feature.rms(y=v, frame_length=1024, hop_length=256)[0]
    vt = librosa.frames_to_time(np.arange(len(rms)), sr=sr, hop_length=256)
    pauses = vocal_pauses(20 * np.log10(rms + 1e-9), vt, a["vocal_below_peak_db"], 0.12, 0.08, a["pause_min_s"])
    out = {"duration": dur, "ibi": ibi, "bpm": 60 / ibi, "coherence": coh, "grid": grid.tolist(),
           "downbeat_phase": phase, "downbeat_source": source, "downbeats": grid[phase::4].tolist(), "pauses": pauses}
    json.dump(out, open(wpath(take, "song.json"), "w"))
    print(f"{60 / ibi:.2f} BPM (coherence {coh:.2f}), downbeat phase {phase} from {source}, "
          f"first downbeat {grid[phase]:.3f}s, {len(pauses)} vocal pauses >= {a['pause_min_s']}s")


# ------------------------------------------------------------------- track
def cmd_track(take, model_path):
    from ultralytics import YOLO
    m = YOLO(model_path); raw = {}
    for i, c in enumerate(take["clips"]):
        frames = []
        for r in m.predict(c, stream=True, verbose=False, conf=0.25, imgsz=960):
            if r.keypoints is None or len(r.keypoints) == 0:
                frames.append([[0, 0, 0]] * COCO); continue
            b = int(np.argmax(r.boxes.conf.cpu().numpy()))
            frames.append(r.keypoints.data[b].cpu().numpy().tolist())
        raw[str(i)] = frames
        print(f"clip {i + 1}: {len(frames)} frames tracked")
    json.dump(raw, open(wpath(take, "pose_raw.json"), "w"))
    finish_pose(take)


def finish_pose(take):
    raw = json.load(open(wpath(take, "pose_raw.json"))); out, log = {}, []
    for ci, frames in raw.items():
        k = np.array(frames, float)
        for hk in take.get("hand_keys", []):
            if str(hk["clip"] - 1) == ci:
                apply_hand_keys(k, hk["keys"], hk["frames"][0], hk["frames"][1])
                log.append(f"clip {hk['clip']}, frames {hk['frames'][0]}-{hk['frames'][1]}: "
                           f"{', '.join(sorted({j for f in hk['keys'].values() for j in f}))} hand-placed ({hk['why']})")
        out[ci] = smooth_joints(k, take.get("smoothing_frames", 9)).tolist()
    json.dump(out, open(wpath(take, "pose.json"), "w"))
    json.dump(log, open(wpath(take, "hand_keys_applied.json"), "w"), indent=1)
    for line in log: print(line)


# ------------------------------------------------------------------- proof
def cmd_proof(take):
    """Contact sheet of tracked skeletons, to find frames that need hand keys."""
    import cv2
    P = json.load(open(wpath(take, "pose.json")))
    E = [(5, 7), (7, 9), (6, 8), (8, 10), (5, 6), (5, 11), (6, 12), (11, 12), (11, 13), (13, 15), (12, 14), (14, 16)]
    rows = []
    for ci, c in enumerate(take["clips"]):
        cap = cv2.VideoCapture(c); n = len(P[str(ci)]); row = []
        for f in np.linspace(0, n - 1, 6).astype(int):
            cap.set(cv2.CAP_PROP_POS_FRAMES, int(f)); ok, img = cap.read(); k = P[str(ci)][f]
            for a, b in E:
                col = (255, 255, 0) if a % 2 else (0, 255, 0)   # cyan = her left, green = her right
                cv2.line(img, tuple(map(int, k[a][:2])), tuple(map(int, k[b][:2])), col, 3)
            cv2.putText(img, f"clip {ci + 1} f{f}", (20, 40), 0, 1.2, (0, 255, 255), 2)
            row.append(cv2.resize(img, (426, 240)))
        rows.append(np.hstack(row))
    out = wpath(take, "proof.jpg"); cv2.imwrite(out, np.vstack(rows)); print("wrote", out)


# ------------------------------------------------------------------ render
def dip_times(k, fps, prominence, rises=True):
    """Source times of the dips (lowest hips) and, if rises, the tops between
    them: the moments pinned to beats."""
    from scipy.signal import find_peaks
    y = (k[:, L_HIP, 1] + k[:, R_HIP, 1]) / 2
    ys = np.convolve(y, np.ones(5) / 5, "same")
    pk, _ = find_peaks(ys, prominence=prominence, distance=8)     # image y grows downward
    if rises:
        tp, _ = find_peaks(-ys, prominence=prominence, distance=8)
        pk = np.sort(np.concatenate([pk, tp]))
    return [p / fps for p in pk if 4 < p < len(k) - 4]


def cmd_render(take, t_start=None, t_end=None):
    import cv2
    S = json.load(open(wpath(take, "song.json"))); P = json.load(open(wpath(take, "pose.json")))
    r = take["render"]; FPS = r["fps"]; SRC_FPS = r["source_fps"]
    DUR = S["duration"]; grid = np.array(S["grid"]); ibi = S["ibi"]
    t_start = 0.0 if t_start is None else t_start; t_end = DUR if t_end is None else t_end
    CX0, CX1 = r["crop_x"]; PW, PH = CX1 - CX0, r["source_size"][1]
    OW, OH = r["output_size"]; SCALE = r["panel_width"] / PW
    PANEL_W, PANEL_H = int(PW * SCALE), int(PH * SCALE)
    LX, RX, PY = 8, OW - 8 - PANEL_W, (OH - PANEL_H) // 2
    GOLD, CYAN = (60, 180, 235), (255, 230, 60)

    frames, kp = {}, {}
    for i, c in enumerate(take["clips"]):
        cap = cv2.VideoCapture(c); fl = []
        while True:
            ok, f = cap.read()
            if not ok: break
            fl.append(f[:, CX0:CX1].copy())
        frames[i] = fl; kp[i] = np.array(P[str(i)], np.float32)
    NSRC = min(len(v) for v in frames.values()); SRC_DUR = (NSRC - 1) / SRC_FPS
    dips = [dip_times(kp[i][:NSRC], SRC_FPS, r["dip_prominence_px"]) for i in range(len(frames))]
    first = int(np.searchsorted(grid, S["downbeats"][0] - 1e-6))
    segs = plan_segments(grid, first, dips, r["beats_per_clip"], SRC_DUR, ibi)
    hold_end = segs[-1]["t1"]
    json.dump({"dips_source_s": dips, "segments": segs}, open(wpath(take, "timeline.json"), "w"))

    geo_xy, outline_xy = pad_cells(take["pad"])
    geo = [np.round(np.array(c) - [CX0, 0]).astype(np.int32) for c in geo_xy]   # drawn on the diagram
    traced = wpath(take, "cells.json")
    cells_xy = json.load(open(traced))["cells"] if os.path.exists(traced) else geo_xy
    cells = [np.round(np.array(c) - [CX0, 0]).astype(np.int32) for c in cells_xy]
    outline = np.round(np.array(outline_xy) - [CX0, 0]).astype(np.int32)
    hull = cv2.convexHull(np.vstack(cells)).astype(np.int32)
    # each cell's glow mask: the cell grown to the middle of its border lines, never into a neighbour
    inner = np.zeros((PH, PW), np.int32) - 1
    for ci, poly in enumerate(cells): cv2.fillPoly(inner, [poly], ci)
    dist, near = None, None
    _bg = (inner < 0).astype(np.uint8)
    dist, lbl = cv2.distanceTransformWithLabels(_bg, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    owner = np.full(lbl.max() + 1, -1, np.int32)
    ys_, xs_ = np.where(_bg == 0); owner[lbl[ys_, xs_]] = inner[ys_, xs_]
    grown = owner[lbl]; grown[dist > r.get("glow_reach_px", 5)] = -1
    glow_masks = [(grown == ci) for ci in range(len(cells))]

    fine = np.arange(0, DUR + 1, 0.005); wgt = np.ones_like(fine); slow = r["pause_speed"]
    for a, b in S["pauses"]:
        m = np.clip(np.minimum((fine - a) / 0.12, (b - fine) / 0.12), 0, 1)
        wgt = np.minimum(wgt, 1 - (1 - slow) * m)
    Wc = np.concatenate([[0], np.cumsum(wgt[:-1] * 0.005)]); Wf = lambda t: np.interp(t, fine, Wc)

    def source_at(t):
        if t < S["downbeats"][0]: return 0, 0.0
        if t >= hold_end: return len(frames) - 1, SRC_DUR
        for s in segs:
            if s["t0"] <= t < s["t1"]:
                for (ta, sa), (tb, sb) in zip(s["anchors"], s["anchors"][1:]):
                    if ta <= t < tb:
                        u = (Wf(t) - Wf(ta)) / max(1e-9, Wf(tb) - Wf(ta)); return s["clip"], sa + u * (sb - sa)
        return len(frames) - 1, SRC_DUR

    def sample(c, s):
        x = min(max(s * SRC_FPS, 0), NSRC - 1.001); i = int(x); a = x - i
        img = cv2.addWeighted(frames[c][i], 1 - a, frames[c][i + 1], a, 0)
        k = (kp[c][i] * (1 - a) + kp[c][i + 1] * a).copy(); k[:, 0] -= CX0
        return img, k

    glow = np.zeros(len(cells))
    # the picture shows exactly what the glow clips already show: a cell is lit while a foot or hand is
    # planted on it (the owner-read keys the glow tool used), on at touch, off at lift, never fading or sliding
    lit_by_clip = {}
    for i in range(len(take["clips"])):
        rp = wpath(take, f"glow_clip{i + 1}.json")
        lit_by_clip[i] = json.load(open(rp))["lit_cells_per_frame"] if os.path.exists(rp) else None
    use_left_glow = bool(r.get("left_glow", False))

    def lit_cells(c, s):
        seq = lit_by_clip.get(c)
        return set() if not seq else set(seq[min(max(int(round(s * SRC_FPS)), 0), len(seq) - 1)])

    def draw_glow(img, strength, masks):
        hit = np.zeros(img.shape[:2], bool)
        for c, e in enumerate(glow):
            if e >= 0.5: hit |= masks[c]
        if hit.any():                                   # a light-gold wash inside the lit triangle only; nothing darkened, nothing spilling
            wash = np.zeros(img.shape, np.float32); wash[hit] = (70, 190, 255)
            soft = cv2.GaussianBlur(wash, (0, 0), 1.5); soft[~hit] = 0
            img[:] = np.clip(img.astype(np.float32) * (1 - 0.6 * hit[..., None]) + soft * 1.1 * strength, 0, 255).astype(np.uint8)

    base = np.zeros((PH, PW, 3), np.uint8)
    for y in range(PH): base[y] = np.array((22, 10, 14)) * (1 - y / PH) + np.array((8, 6, 10))
    cv2.fillPoly(base, [outline], (26, 16, 20))
    lines = np.zeros_like(base)
    for poly in geo: cv2.polylines(lines, [poly], True, (40, 150, 230), 2, cv2.LINE_AA)
    cv2.polylines(lines, [outline], True, (60, 190, 255), 3, cv2.LINE_AA)
    base = cv2.add(base, cv2.add(lines, cv2.GaussianBlur(lines, (0, 0), 5)))
    P2 = lambda k, j: (int(round(k[j, 0])), int(round(k[j, 1])))
    TEAL, TEAL_D, ORANGE, ORB = (185, 205, 40), (70, 80, 12), (30, 140, 255), (110, 205, 255)
    foot_k, FOOT_MAX = r.get("foot_k", 0.42), r.get("sole_max_px", 60)

    def sole(k, an, kn):
        v = k[an, :2] - k[kn, :2]; n = np.hypot(*v)
        return k[an, :2] + (v * min(foot_k, FOOT_MAX / max(n, 1e-6)))

    def limb(lay, a, b, wa, wb, rings):
        a, b = np.asarray(a, np.float32), np.asarray(b, np.float32); d = b - a; n = np.hypot(*d)
        if n < 2: return
        u = d / n; nrm = np.array([-u[1], u[0]], np.float32)
        poly = np.array([a + nrm * wa / 2, b + nrm * wb / 2, b - nrm * wb / 2, a - nrm * wa / 2], np.int32)
        cv2.fillPoly(lay[0], [poly], TEAL_D); cv2.polylines(lay[1], [poly], True, TEAL, 2, cv2.LINE_AA)
        for f in np.linspace(0, 1, rings + 2)[1:-1]:                     # wire rings across the limb
            w = wa + (wb - wa) * f; c = a + d * f
            cv2.line(lay[1], tuple((c + nrm * w / 2).astype(int)), tuple((c - nrm * w / 2).astype(int)), TEAL, 1, cv2.LINE_AA)
        for g in (-0.25, 0.25):                                         # and two wires along it
            cv2.line(lay[1], tuple((a + nrm * wa * g).astype(int)), tuple((b + nrm * wb * g).astype(int)), TEAL, 1, cv2.LINE_AA)

    def dancer(img, k, dxy=(0.0, 0.0)):
        """A mesh-body wireframe figure from the tracked joints: teal wire limbs, torso grid, head with hair,
        orange joint orbs, boots from ankle to sole. Drawn from state, never creating it."""
        k = k.copy(); k[:, 0] += dxy[0]; k[:, 1] += dxy[1]
        ok = k[:, 2] > 0.3; fill = np.zeros(img.shape, np.uint8); wire = np.zeros(img.shape, np.uint8); lay = (fill, wire)
        torso = [5, 6, 12, 11]
        if ok[torso].all():
            t = np.array([P2(k, j) for j in torso], np.int32); cv2.fillPoly(fill, [t], TEAL_D); cv2.polylines(wire, [t], True, TEAL, 2, cv2.LINE_AA)
            for f in np.linspace(0.15, 0.85, 6):
                cv2.line(wire, tuple((t[0] * (1 - f) + t[3] * f).astype(int)), tuple((t[1] * (1 - f) + t[2] * f).astype(int)), TEAL, 1, cv2.LINE_AA)
                cv2.line(wire, tuple((t[0] * (1 - f) + t[1] * f).astype(int)), tuple((t[3] * (1 - f) + t[2] * f).astype(int)), TEAL, 1, cv2.LINE_AA)
        for (a, b, wa, wb, rg) in ((5, 7, 24, 20, 3), (7, 9, 20, 15, 3), (6, 8, 24, 20, 3), (8, 10, 20, 15, 3),
                                   (11, 13, 42, 30, 4), (13, 15, 30, 22, 4), (12, 14, 42, 30, 4), (14, 16, 30, 22, 4)):
            if ok[a] and ok[b]: limb(lay, k[a, :2], k[b, :2], wa, wb, rg)
        for an, kn in ((15, 13), (16, 14)):                              # boots: ankle to the sole, heel behind
            if ok[an] and ok[kn]:
                so = sole(k, an, kn); v = so - k[an, :2]; n = np.hypot(*v) + 1e-6; nrm = np.array([-v[1], v[0]]) / n
                boot = np.array([k[an, :2] + nrm * 15, so + nrm * 14, so - nrm * 14, k[an, :2] - nrm * 15], np.int32)
                cv2.fillPoly(fill, [boot], (40, 70, 140)); cv2.polylines(wire, [boot], True, ORANGE, 2, cv2.LINE_AA)
        if ok[5] and ok[6]:
            rr = max(12, int(np.hypot(*(k[5, :2] - k[6, :2])) * 0.42)); nk = (k[5, :2] + k[6, :2]) / 2
            hc = k[0, :2] if ok[0] else nk - [0, rr * 1.6]; hc = (int(hc[0]), int(hc[1] - rr * 0.25))
            cv2.ellipse(fill, hc, (int(rr * 0.8), rr), 0, 0, 360, TEAL_D, -1, cv2.LINE_AA)
            cv2.ellipse(wire, hc, (int(rr * 0.8), rr), 0, 0, 360, TEAL, 2, cv2.LINE_AA)
            for f in (0.35, 0.7): cv2.ellipse(wire, hc, (int(rr * 0.8 * f), rr), 0, 0, 360, TEAL, 1, cv2.LINE_AA)
            for f in (-0.4, 0.4): cv2.ellipse(wire, (hc[0], hc[1] + int(rr * f)), (int(rr * 0.8 * np.sqrt(1 - f * f)), 3), 0, 0, 360, TEAL, 1, cv2.LINE_AA)
            for q in np.linspace(-0.9, 0.9, 7):                         # wavy hair strands
                x0 = hc[0] + q * rr * 0.8; pts = [(int(x0 + 5 * np.sin(j * 0.9 + q * 4)), int(hc[1] - rr * 0.7 + j * rr * 0.22)) for j in range(9)]
                cv2.polylines(wire, [np.array(pts, np.int32)], False, TEAL, 1, cv2.LINE_AA)
            cv2.line(wire, hc, (int(nk[0]), int(nk[1])), TEAL, 3, cv2.LINE_AA)
        img = cv2.addWeighted(img, 1.0, cv2.add(fill, np.zeros_like(fill)), 0.9, 0)
        img = cv2.add(img, cv2.add(wire, cv2.GaussianBlur(wire, (0, 0), 4)))
        orb = np.zeros(img.shape, np.uint8)
        for j in (5, 6, 7, 8, 9, 10, 11, 12, 13, 14):
            if ok[j]: cv2.circle(orb, P2(k, j), 8, ORANGE, -1, cv2.LINE_AA)
        for an, kn in ((15, 13), (16, 14)):
            if ok[an]: cv2.circle(orb, P2(k, an), 8, ORANGE, -1, cv2.LINE_AA)
        img = cv2.add(img, cv2.add(orb, cv2.GaussianBlur(orb, (0, 0), 7)))
        for j in (5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16):
            if ok[j]: cv2.circle(img, P2(k, j), 4, ORB, -1, cv2.LINE_AA)
        return img

    def diagram(k, dxy=(0.0, 0.0)):
        img = base.copy(); draw_glow(img, 0.8, glow_masks)
        return dancer(img, k, dxy)

    # ---- pass 1: where the figure is in every output frame (clip, time, joints), pass 2: smooth it, plant it
    N0, N1 = int(round(t_start * FPS)), int(round(t_end * FPS)); recs = []
    for n in range(N0, N1):
        c, s = source_at(n / FPS); img, k = sample(c, s); recs.append((c, s, k))
    K = np.stack([q[2] for q in recs]); runs, a0 = [], 0
    for i in range(1, len(recs) + 1):
        if i == len(recs) or recs[i][0] != recs[i - 1][0] or abs(recs[i][1] - recs[i - 1][1]) * SRC_FPS > 3.5: runs.append((a0, i)); a0 = i
    from scipy.signal import savgol_filter
    win = int(r.get("smooth_frames", 9)) | 1
    for a, b in runs:
        if b - a < win: continue
        for j in range(17):
            lo = K[a:b, j, 2] < 0.3
            for d in (0, 1):
                v = K[a:b, j, d].copy()
                if (~lo).sum() >= 2: v[lo] = np.interp(np.flatnonzero(lo), np.flatnonzero(~lo), v[~lo])
                K[a:b, j, d] = savgol_filter(v, win, 2)
    # keep her on the instrument: for each planted foot (a lit cell holds it) move the figure the shortest way so the sole lands inside that cell
    SHIFT = np.zeros((len(recs), 2), np.float32); LIT = []
    for i, (c, s, _) in enumerate(recs):
        L = lit_cells(c, s); LIT.append(L); want = []
        for an, kn in ((L_AN, L_KN), (R_AN, R_KN)):
            if K[i, an, 2] < 0.3 or K[i, kn, 2] < 0.3: continue
            so = sole(K[i], an, kn); best = None
            for ci in L:                                                # nearest lit cell to this sole
                cen = cells[ci].mean(axis=0); d = float(np.hypot(*(cen - so)))
                if d < 90 and (best is None or d < best[0]): best = (d, ci, cen)
            if best is None: continue
            _, ci, cen = best; ins = cv2.pointPolygonTest(cells[ci], (float(so[0]), float(so[1])), True)
            if ins < 0: want.append((cen - so) * min(1.0, -ins / max(1e-6, np.hypot(*(cen - so)))))
        if want: SHIFT[i] = np.clip(np.mean(want, axis=0), -r.get("lock_max_px", 30), r.get("lock_max_px", 30))
    for a, b in runs:
        for d in (0, 1):
            if b - a >= 5: SHIFT[a:b, d] = np.convolve(np.pad(SHIFT[a:b, d], 3, mode="edge"), np.ones(7) / 7, "valid")

    out = take["output"]
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{OW}x{OH}", "-r", str(FPS), "-i", "-",
                           "-ss", f"{t_start:.3f}", "-t", f"{t_end - t_start:.3f}", "-i", take["song"], "-map", "0:v", "-map", "1:a",
                           "-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k",
                           "-shortest", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
    hips = []
    for idx, n in enumerate(range(N0, N1)):
        c, s, _ = recs[idx]; img, _k = sample(c, s); k = K[idx]
        glow[:] = 0
        for ci in LIT[idx]: glow[ci] = 1.0
        hips.append((k[L_HIP, 1] + k[R_HIP, 1]) / 2)
        left = img.copy()
        if use_left_glow: draw_glow(left, 1.0, glow_masks)
        right = diagram(k, SHIFT[idx])
        canvas = np.zeros((OH, OW, 3), np.uint8)
        for x, p in ((LX, left), (RX, right)):
            canvas[PY:PY + PANEL_H, x:x + PANEL_W] = cv2.resize(p, (PANEL_W, PANEL_H), interpolation=cv2.INTER_AREA)
            cv2.rectangle(canvas, (x - 3, PY - 3), (x + PANEL_W + 2, PY + PANEL_H + 2), GOLD, 3, cv2.LINE_AA)
        ff.stdin.write(canvas.tobytes())
    ff.stdin.close(); ff.wait()

    from scipy.signal import find_peaks
    hy = np.convolve(hips, np.ones(5) / 5, "same"); pk, _ = find_peaks(hy, prominence=r["dip_prominence_px"], distance=8)
    off = [float(np.min(np.abs(grid - (t_start + p / FPS)))) for p in pk]
    report = {"output": out, "bpm": S["bpm"], "dips": len(pk),
              "dip_to_beat_median_s": float(np.median(off)) if off else None,
              "dip_to_beat_p90_s": float(np.percentile(off, 90)) if off else None,
              "vocal_pauses": len(S["pauses"]), "hand_keys": json.load(open(wpath(take, "hand_keys_applied.json")))}
    json.dump(report, open(wpath(take, "render_report.json"), "w"), indent=1)
    print(f"wrote {out}: {len(pk)} dips, median {report['dip_to_beat_median_s']:.3f}s from a beat")


# -------------------------------------------------------------------- glow
# One clip in, the same clip out, with a pad cell lit only while a foot or hand
# is planted on it: on at touch, off at lift, never sliding from cell to cell.
# Nothing else in the picture changes (checked frame by frame afterwards).
LIMBS_GLOW = {"left_foot": (L_AN, L_KN), "right_foot": (R_AN, R_KN),
              "left_hand": (L_WR, L_EL), "right_hand": (R_WR, R_EL)}
GLOW_DEFAULTS = {
    "foot_k": 0.42,            # sole = ankle + foot_k * (ankle - knee)
    "palm_k": 0.35,            # palm = wrist + palm_k * (wrist - elbow)
    "box_half_px": 14,         # contact box around the sole or palm
    "min_cell_frac": 0.25,     # share of the box that must lie on one cell
    "plant_window": 7,         # frames looked at to call a limb planted
    "plant_range_px": 12,      # the sole or palm may wander this far inside the window
    "min_contact_frames": 4,   # shorter touches are not lit (and are listed)
    "bridge_frames": 2,        # a tracker dropout this short inside one contact is bridged
    "palette_drift": 15, "plate_window": 6,
    "reference_clip": 1,       # every clip shows this clip's empty pad: one instrument for the whole video
    "zone_grow_px": 48, "zone_feather_px": 10,   # the pad zone is the pad outline grown to take in its rails and base
    "overlay": True,          # draw only on the lit cells, on the untouched source, behind a person matte (no pad replacement)
    "matte_grow_px": 9, "seg_model": "yolo11m-seg.pt", "seg_conf": 0.2,
    "core_max_drift": 40,      # beyond this the pad colour swings so hard the core would keep a halo of the wrong palette
    "core_scale": 0.65,        # share of the generous dancer mask that is always kept as she is
    "line_bgr": (190, 235, 255), "fill_bgr": (30, 165, 255),   # the highlight: the cell's own lines in warm gold, a light fill
    "line_mix": 1.0, "fill_mix": 0.55, "line_lo": 70, "line_span": 110,
    "fg_threshold": 38,        # per-channel difference from the empty pad that counts as the dancer
    "glow_reach_px": 9,        # a cell owns the border lines out to the middle of the line (about half its thickness), never past it
}


def contact_points(k, limb, cfg):
    """Sole (feet) or palm (hands) point per frame, from the tracked joints. k: (n, 17, 3)."""
    a, b = LIMBS_GLOW[limb]
    f = cfg["foot_k"] if "foot" in limb else cfg["palm_k"]
    return k[:, a, :2] + f * (k[:, a, :2] - k[:, b, :2]), k[:, a, 2]


def planted_mask(pts, conf, window, max_range, min_conf=0.3):
    """True where the point stays within max_range px for the whole window around the frame.
    Unknown (low confidence) is never planted."""
    n, h = len(pts), window // 2
    out = np.zeros(n, bool)
    for i in range(n):
        lo, hi = max(0, i - h), min(n, i + h + 1)
        if hi - lo <= h: continue
        w = pts[lo:hi]
        out[i] = conf[lo:hi].min() >= min_conf and np.hypot(np.ptp(w[:, 0]), np.ptp(w[:, 1])) <= max_range
    return out


def cell_under(labels, pt, half, min_frac):
    """Index of the cell holding at least min_frac of the (2*half)-square box around pt, else -1."""
    H, W = labels.shape
    x0, x1 = int(round(pt[0])) - half, int(round(pt[0])) + half
    y0, y1 = int(round(pt[1])) - half, int(round(pt[1])) + half
    x0c, x1c, y0c, y1c = max(0, x0), min(W, x1), max(0, y0), min(H, y1)
    if x1c <= x0c or y1c <= y0c: return -1
    box = labels[y0c:y1c, x0c:x1c].ravel(); box = box[box >= 0]
    if box.size == 0: return -1
    cnt = np.bincount(box); c = int(np.argmax(cnt))
    return c if cnt[c] >= min_frac * (2 * half) ** 2 else -1


def contact_runs(cell_ids, min_len, bridge):
    """Per-frame cell ids (-1 = not touching) -> [(first_frame, last_frame, cell)].
    Same cell only: a foot that moves to the next cell is a new contact, never a slide."""
    n, runs, i = len(cell_ids), [], 0
    while i < n:
        if cell_ids[i] < 0: i += 1; continue
        j = i
        while j + 1 < n and cell_ids[j + 1] == cell_ids[i]: j += 1
        runs.append([i, j, int(cell_ids[i])]); i = j + 1
    merged = []
    for r in runs:
        if merged and merged[-1][2] == r[2] and r[0] - merged[-1][1] - 1 <= bridge: merged[-1][1] = r[1]
        else: merged.append(r)
    return [tuple(r) for r in merged if r[1] - r[0] + 1 >= min_len], [tuple(r) for r in merged if r[1] - r[0] + 1 < min_len]


def apply_contact_keys(ids, keys, limb, clip_no, resolve):
    """Contacts the owner read off the frames (take file "contacts"). A limb with any key for this
    clip takes its contacts ONLY from its keys: frames no key covers mean no contact, whatever the
    tracker says. A key names the cell by a point inside it ("cell_at": [x, y], source pixels), so
    it survives a re-trace of the pad; "cell_at": null means the limb touches nothing there.
    Returns (keyed, notes)."""
    mine = [k for k in keys if k["clip"] == clip_no and k["limb"] == limb]
    if not mine: return False, []
    ids[:] = -1; notes = []
    for key in mine:
        a, b = key["frames"]
        cell = -1 if key["cell_at"] is None else resolve(key["cell_at"])
        if cell is None: sys.exit(f"contact key for {limb}, frames {a}-{b}: no pad cell at {key['cell_at']}")
        ids[a:b + 1] = cell
        notes.append(f"{limb}, frames {a}-{b}: {'no contact' if cell < 0 else 'cell ' + str(cell)} ({key['why']})")
    return True, notes


def lit_frames(runs_by_limb, n):
    """lit[f] = set of cells lit on frame f. Hard on at the first planted frame, hard off after the last."""
    lit = [set() for _ in range(n)]
    for runs in runs_by_limb.values():
        for a, b, c in runs:
            for f in range(a, b + 1): lit[f].add(c)
    return lit


def pad_zone_mask(outline_xy, shape, grow_px):
    """The pad, its rails and its base: the pad outline filled and grown. 1 inside, 0 outside."""
    import cv2
    m = np.zeros(shape, np.uint8); cv2.fillPoly(m, [np.round(np.array(outline_xy)).astype(np.int32)], 1)
    k = int(grow_px) * 2 + 1
    return cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))


def person_cover(k, shape, scale=1.0):
    """A deliberately generous mask of where the dancer can be, from her joints. Used only to
    keep her out of the empty-pad plate; never drawn."""
    import cv2
    m = np.zeros(shape, np.uint8); ok = k[:, 2] > 0.2
    for a, b in ((5, 7), (7, 9), (6, 8), (8, 10), (11, 13), (13, 15), (12, 14), (14, 16), (5, 6), (11, 12), (5, 11), (6, 12)):
        if ok[a] and ok[b]: cv2.line(m, (int(k[a, 0]), int(k[a, 1])), (int(k[b, 0]), int(k[b, 1])), 1, max(1, int(70 * scale)))
    for j, r in ((15, 70), (16, 70), (9, 55), (10, 55), (0, 60)):
        if ok[j]: cv2.circle(m, (int(k[j, 0]), int(k[j, 1])), max(1, int(r * scale)), 1, -1)
    return m.astype(bool)


def person_matte(frames, P, box, cfg, scale=0.45):
    """Per-frame mask of the dancer from a segmentation model plus her joints, grown a little so a boot
    edge is never taken for pad. Cropped to box. Used only to keep the overlay off her."""
    import cv2
    from ultralytics import YOLO
    x0, y0, x1, y1 = box; H, W = frames[0].shape[:2]; model = YOLO(cfg["seg_model"]); out = []
    k = np.ones((2 * cfg["matte_grow_px"] + 1,) * 2, np.uint8)
    for f, fr in enumerate(frames):
        m = np.zeros((H, W), np.uint8)
        res = model.predict(fr, classes=[0], conf=cfg["seg_conf"], verbose=False)[0]
        if res.masks is not None:
            for mm in res.masks.data.cpu().numpy(): m |= cv2.resize(mm.astype(np.uint8), (W, H), interpolation=cv2.INTER_NEAREST)
        m |= person_cover(P[f], (H, W), scale).astype(np.uint8)
        out.append(cv2.dilate(m, k)[y0:y1, x0:x1].astype(bool))
    return out


def cmd_glow(take, clip_no, out=None):
    import cv2
    cfg = dict(GLOW_DEFAULTS); cfg.update(take.get("glow", {}))
    src = take["clips"][clip_no - 1]
    out = out or wpath(take, os.path.splitext(os.path.basename(src))[0] + "-glow.mp4")
    P = np.array(json.load(open(wpath(take, "pose.json")))[str(clip_no - 1)])
    cells_xy = json.load(open(wpath(take, "cells.json")))["cells"]
    cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS)
    frames = []
    while True:
        ok, f = cap.read()
        if not ok: break
        frames.append(f)
    cap.release()
    n, (H, W) = len(frames), frames[0].shape[:2]
    if len(P) != n: sys.exit(f"pose has {len(P)} frames but the clip has {n}; run track again")

    cells = [np.round(np.array(c)).astype(np.int32) for c in cells_xy]
    inner = np.full((H, W), -1, np.int32)
    for ci, poly in enumerate(cells): cv2.fillPoly(inner, [poly], ci)
    bg = (inner < 0).astype(np.uint8)
    dist, lbl = cv2.distanceTransformWithLabels(bg, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    owner = np.full(lbl.max() + 1, -1, np.int32)
    ys_, xs_ = np.where(bg == 0); owner[lbl[ys_, xs_]] = inner[ys_, xs_]
    grown = owner[lbl]; grown[dist > cfg["glow_reach_px"]] = -1     # each cell's own area plus its border lines

    def resolve(pt):
        """The pad cell holding this source pixel, or the nearest cell within 12 px."""
        x, y = int(round(pt[0])), int(round(pt[1]))
        if 0 <= y < H and 0 <= x < W and grown[y, x] >= 0: return int(grown[y, x])
        best, bd = None, -12.0
        for ci, poly in enumerate(cells):
            d = cv2.pointPolygonTest(poly, (float(pt[0]), float(pt[1])), True)
            if d > bd: best, bd = ci, d
        return best

    # ---- contacts: planted limb + the one cell under it, per frame
    runs_by_limb, short, notes = {}, [], []
    keys = take.get("contacts", [])
    for limb in LIMBS_GLOW:
        pts, conf = contact_points(P, limb, cfg)
        planted = planted_mask(pts, conf, cfg["plant_window"], cfg["plant_range_px"])
        ids = np.full(n, -1, np.int32)
        for f in range(n):
            if planted[f]: ids[f] = cell_under(grown, pts[f], cfg["box_half_px"], cfg["min_cell_frac"])
        keyed, kn = apply_contact_keys(ids, keys, limb, clip_no, resolve)
        notes += kn
        runs, dropped = contact_runs(ids, cfg["min_contact_frames"], cfg["bridge_frames"])
        runs_by_limb[limb] = runs
        short += [{"limb": limb, "frames": [a, b], "cell": c} for a, b, c in dropped]
    lit = lit_frames(runs_by_limb, n)

    # ---- the instrument: every clip shows the same KIRTLED, the one in the reference clip, whatever Kling drew
    _, outline_xy = pad_cells(take["pad"])
    zone = pad_zone_mask(outline_xy, (H, W), cfg["zone_grow_px"])                  # the pad, its rails and base
    ys, xs = np.where(zone > 0)
    y0, y1, x0, x1 = max(0, ys.min()), min(H, ys.max() + 1), max(0, xs.min()), min(W, xs.max() + 1)
    zsoft = cv2.GaussianBlur(zone.astype(np.float32), (0, 0), cfg["zone_feather_px"])[y0:y1, x0:x1]
    idx = list(range(0, n, 2))
    covers = [person_cover(P[i], (H, W))[y0:y1, x0:x1] for i in range(n)]
    cores = [person_cover(P[i], (H, W), cfg["core_scale"])[y0:y1, x0:x1] for i in range(n)]
    stack = np.stack([frames[i][y0:y1, x0:x1] for i in idx]).astype(np.float32)
    for q, i in enumerate(idx): stack[q][covers[i]] = np.nan
    with warnings.catch_warnings():
        warnings.simplefilter("ignore", RuntimeWarning)
        plate = np.nanmedian(stack, axis=0)
    never = np.isnan(plate).any(axis=2); plate_fallback = int(never.sum())
    if plate_fallback:
        plate[never] = np.median(np.stack([frames[i][y0:y1, x0:x1] for i in idx]), axis=0)[never]
    plate = plate.astype(np.float32); del stack
    refpath = wpath(take, "pad_reference.npy")
    if clip_no == cfg["reference_clip"]:
        np.save(refpath, plate); np.save(wpath(take, "pad_reference_box.npy"), np.array([x0, y0, x1, y1]))
        ref = plate
    else:
        if not os.path.exists(refpath): sys.exit(f"run glow on clip {cfg['reference_clip']} first: it makes the reference pad every clip is locked to")
        ref = np.load(refpath).astype(np.float32)
        if ref.shape != plate.shape: sys.exit("the reference pad does not fit this clip's pad zone")
    # Some clips change the pad's colour. One empty-pad plate cannot serve those, so each frame then
    # gets its own plate from the frames around it. That plate only finds the dancer; what is drawn is the reference.
    reach_all = grown[y0:y1, x0:x1] >= 0
    pad_mean = np.array([frames[i][y0:y1, x0:x1][reach_all & ~covers[i]].mean(axis=0) for i in range(n)])
    drift = float(np.abs(pad_mean - np.median(pad_mean, axis=0)).max())
    palette_shifts = drift > cfg["palette_drift"]

    def plate_for(f):
        if not palette_shifts: return plate
        lo, hi = max(0, f - cfg["plate_window"]), min(n, f + cfg["plate_window"] + 1)
        st = np.stack([frames[i][y0:y1, x0:x1] for i in range(lo, hi)]).astype(np.float32)
        for q, i in enumerate(range(lo, hi)): st[q][covers[i]] = np.nan
        with warnings.catch_warnings():
            warnings.simplefilter("ignore", RuntimeWarning)
            pl = np.nanmedian(st, axis=0)
        bad = np.isnan(pl).any(axis=2)
        if bad.any(): pl[bad] = plate[bad]      # she covers it all around this frame: the whole-clip plate, so she is never painted over
        return pl

    gold_line = np.array(cfg["line_bgr"], np.float32); gold_fill = np.array(cfg["fill_bgr"], np.float32)
    reach = grown[y0:y1, x0:x1]
    ref_lum = ref.mean(axis=2)
    line_w = np.clip((ref_lum - cfg["line_lo"]) / cfg["line_span"], 0, 1)[..., None]     # how much of each pixel is a bright pad line
    inner_c = inner[y0:y1, x0:x1] >= 0
    # Only the pad zone's rectangle is redrawn, as a lossless patch laid over the untouched source, so the
    # rest of the picture never takes a colour round trip. Even offsets and sizes keep chroma aligned.
    px0, py0 = x0 - x0 % 2, y0 - y0 % 2
    px1, py1 = x1 + (x1 - px0) % 2, y1 + (y1 - py0) % 2
    px1, py1 = min(px1, W - (W - px0) % 2), min(py1, H - (H - py0) % 2)
    patch_path = os.path.splitext(out)[0] + ".patch.mkv"
    sx, sy = x0 - px0, y0 - py0
    pw, ph = px1 - px0, py1 - py0
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{pw}x{ph}", "-r", f"{fps:g}", "-i", "-",
                           "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuva444p", "-c:v", "ffv1", patch_path], stdin=subprocess.PIPE)
    dancer, lit_px, unlit_px, painted, dmasks = [], [], [], [], []
    mattes = person_matte(frames, P, (x0, y0, x1, y1), cfg) if cfg["overlay"] else None
    for f in range(n):
        crop = frames[f][y0:y1, x0:x1].astype(np.float32)
        diff = np.abs(crop - plate_for(f)).max(axis=2) > cfg["fg_threshold"]
        diff = cv2.morphologyEx(diff.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        diff = cv2.dilate(diff, np.ones((5, 5), np.uint8)).astype(bool)          # the dancer, her reflection and her light
        if drift < cfg["core_max_drift"]: diff |= cores[f]                                                         # and wherever her joints say she is, so a still boot is never taken for pad
        on = np.isin(reach, list(lit[f])) if lit[f] else np.zeros(reach.shape, bool)
        if cfg["overlay"]:
            diff = mattes[f]; ref = crop; ref_lum = crop.mean(axis=2)
            line_w = np.clip((ref_lum - cfg["line_lo"]) / cfg["line_span"], 0, 1)[..., None]
            zsoft = np.ones(on.shape, np.float32)
        # the cell highlight, drawn on the reference: its own lines brightened to gold, a light gold fill inside the cell
        lit_img = ref * (1 - cfg["line_mix"] * line_w) + gold_line * (cfg["line_mix"] * line_w)
        lit_img = np.where(inner_c[..., None], lit_img * (1 - cfg["fill_mix"]) + gold_fill * cfg["fill_mix"], lit_img)
        base = np.where(on[..., None], lit_img, ref)
        free = cv2.GaussianBlur((~diff).astype(np.float32), (0, 0), 1.2)           # 1 where the pad is bare, soft at her edge
        alpha = zsoft * free
        if cfg["overlay"]: alpha = cv2.GaussianBlur((on & ~diff).astype(np.float32), (0, 0), 0.8) * (1 if on.any() else 0)   # only the lit cell, never on her
        patch = np.zeros((ph, pw, 4), np.uint8)
        patch[sy:sy + (y1 - y0), sx:sx + (x1 - x0), :3] = np.clip(base, 0, 255).astype(np.uint8)
        patch[sy:sy + (y1 - y0), sx:sx + (x1 - x0), 3] = np.clip(alpha * 255, 0, 255).astype(np.uint8)
        ff.stdin.write(patch.tobytes())
        want_on = on & ~diff
        painted.append({int(ci): int((want_on & (inner[y0:y1, x0:x1] == ci)).sum()) for ci in lit[f]})   # inside the cell proper
        dancer.append(int(diff.sum())); lit_px.append(int(want_on.sum())); unlit_px.append(0); dmasks.append(np.packbits(diff))
    np.savez_compressed(wpath(take, f"glow_clip{clip_no}_dancer.npz"), masks=np.array(dmasks), shape=np.array(diff.shape), box=np.array([x0, y0, x1, y1]))
    ff.stdin.close(); ff.wait()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-i", patch_path,
                    "-filter_complex", f"[0:v]setpts=N/({fps:g}*TB)[a];[1:v]setpts=N/({fps:g}*TB)[b];[a][b]overlay={px0}:{py0}:format=yuv420:shortest=1[v]",
                    "-map", "[v]", "-map", "0:a?", "-r", f"{fps:g}", "-fps_mode", "cfr", "-c:v", "libx264", "-preset", "slow", "-crf", "8", "-pix_fmt", "yuv420p",
                    "-c:a", "copy", "-movflags", "+faststart", out], check=True)
    os.remove(patch_path)

    events = [{"limb": l, "cell": c, "on_frame": a, "off_frame": b + 1, "on_s": round(a / fps, 3), "off_s": round((b + 1) / fps, 3)}
              for l, runs in runs_by_limb.items() for a, b, c in runs]
    events.sort(key=lambda e: (e["on_frame"], e["limb"]))
    report = {"source": src, "output": out, "frames": n, "fps": fps, "settings": cfg, "contacts": events,
              "too_short_not_lit": short, "contact_keys_used": notes, "plate_pixels_never_clear": plate_fallback, "palette_shifts": palette_shifts, "palette_drift": round(drift, 1),
              "lit_cells_per_frame": [sorted(x) for x in lit], "lit_cell_painted_px": [{str(k): v for k, v in d.items()} for d in painted]}
    json.dump(report, open(wpath(take, f"glow_clip{clip_no}.json"), "w"), indent=1)
    print(f"wrote {out}: {len(events)} contacts, {len(short)} too short to light, {len(notes)} contact keys used")
    for e in events: print(f"  {e['limb']:<11} cell {e['cell']:>2}  on {e['on_s']:.3f}s  off {e['off_s']:.3f}s")


def cmd_glowcheck(take, clip_no, out=None):
    """Prove the glow clip changed nothing but the pad: same frames, size and rate; off the pad no
    change beyond what a plain re-encode of the source does; every cell brighter exactly on the
    frames the report lists and never brighter otherwise."""
    import cv2
    src = take["clips"][clip_no - 1]
    out = out or wpath(take, os.path.splitext(os.path.basename(src))[0] + "-glow.mp4")
    rep = json.load(open(wpath(take, f"glow_clip{clip_no}.json")))
    cells = [np.round(np.array(c)).astype(np.int32) for c in json.load(open(wpath(take, "cells.json")))["cells"]]
    floor = wpath(take, "floor_reencode.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-map", "0:v", "-c:v", "libx264", "-preset", "slow", "-crf", "8",
                    "-pix_fmt", "yuv420p", floor], check=True)
    a, b = cv2.VideoCapture(src), cv2.VideoCapture(out)
    fa, fb = a.get(cv2.CAP_PROP_FRAME_COUNT), b.get(cv2.CAP_PROP_FRAME_COUNT)
    problems = []
    if fa != fb: problems.append(f"frame count {int(fa)} -> {int(fb)}")
    if (a.get(cv2.CAP_PROP_FRAME_WIDTH), a.get(cv2.CAP_PROP_FRAME_HEIGHT)) != (b.get(cv2.CAP_PROP_FRAME_WIDTH), b.get(cv2.CAP_PROP_FRAME_HEIGHT)):
        problems.append("size changed")
    if abs(a.get(cv2.CAP_PROP_FPS) - b.get(cv2.CAP_PROP_FPS)) > 1e-6: problems.append("frame rate changed")
    _, f0 = a.read(); H, W = f0.shape[:2]; a.set(cv2.CAP_PROP_POS_FRAMES, 0)
    cfg = {**GLOW_DEFAULTS, **take.get("glow", {})}
    _, outline_xy = pad_cells(take["pad"])
    zone = pad_zone_mask(outline_xy, (H, W), cfg["zone_grow_px"] + cfg["zone_feather_px"] + 6).astype(bool)   # the pad area and its margin
    dz = np.load(wpath(take, f"glow_clip{clip_no}_dancer.npz")); shp = tuple(int(v) for v in dz["shape"]); x0, y0, x1, y1 = [int(v) for v in dz["box"]]
    overlay = cfg["overlay"]
    ref = None if overlay else np.load(wpath(take, "pad_reference.npy")).astype(np.float32).mean(axis=2)
    per_cell = []
    for c in cells:
        m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [c], 1); per_cell.append(cv2.erode(m, np.ones((3, 3), np.uint8))[y0:y1, x0:x1].astype(bool))

    def off_pad(path):
        s_, o_ = cv2.VideoCapture(src), cv2.VideoCapture(path); mx, tot, k = 0, 0.0, 0
        while True:
            ok1, x = s_.read(); ok2, y = o_.read()
            if not (ok1 and ok2): break
            d = np.abs(x.astype(np.int16) - y.astype(np.int16)).max(axis=2)[~zone]
            mx = max(mx, int(d.max())); tot += float(d.mean()); k += 1
        return mx, tot / max(1, k)

    fl_max, fl_mean = off_pad(floor); gl_max, gl_mean = off_pad(out)
    if gl_mean > fl_mean + 0.15 or gl_max > fl_max + 8:
        problems.append(f"off the pad the glow clip differs more than a plain re-encode (mean {gl_mean:.3f} vs {fl_mean:.3f}, max {gl_max} vs {fl_max})")
    # on the pad the picture must equal the one reference instrument; a cell differs from it exactly while lit
    wrong, lit, covered = [], rep["lit_cells_per_frame"], 0
    b.set(cv2.CAP_PROP_POS_FRAMES, 0); a.set(cv2.CAP_PROP_POS_FRAMES, 0)
    for f in range(int(min(fa, fb))):
        _, y = b.read(); _, xs_ = a.read()
        if overlay: ref = xs_[y0:y1, x0:x1].astype(np.float32).mean(axis=2)     # overlay mode: the reference is the source itself
        yl = y[y0:y1, x0:x1].astype(np.float32).mean(axis=2)
        dm = np.unpackbits(dz["masks"][f])[:shp[0] * shp[1]].reshape(shp).astype(np.uint8)
        dm = cv2.dilate(dm, np.ones((9, 9), np.uint8)).astype(bool)
        for ci, m in enumerate(per_cell):
            vis = m & ~dm
            if m.sum() < 60: continue
            if vis.sum() < 0.15 * m.sum(): covered += ci in lit[f]; continue          # she stands on most of it: too little left to measure
            d = yl[vis] - ref[vis]
            if ci in lit[f]:
                if float(np.median(d)) < (4 if overlay else 10): wrong.append((f, ci, "lit cell not brighter than the reference", round(float(np.median(d)), 1)))
            elif abs(float(np.median(d))) > 6 or float(np.percentile(np.abs(d), 90)) > 28:
                wrong.append((f, ci, "unlit cell differs from the reference", round(float(np.median(d)), 1)))
    res = {"frames": [int(fa), int(fb)], "off_pad_mean_diff": round(gl_mean, 3), "off_pad_max_diff": gl_max,
           "plain_reencode_mean_diff": round(fl_mean, 3), "plain_reencode_max_diff": fl_max,
           "cell_frames_wrong": len(wrong), "lit_cell_frames_fully_covered_by_dancer": covered, "examples": wrong[:12], "problems": problems, "pass": not problems and not wrong}
    json.dump(res, open(wpath(take, f"glowcheck_clip{clip_no}.json"), "w"), indent=1)
    print(json.dumps(res, indent=1))
    if not res["pass"]: sys.exit(1)


if __name__ == "__main__":
    cmd, take = sys.argv[1], load_take(sys.argv[2])
    if cmd == "analyse": cmd_analyse(take)
    elif cmd == "track": cmd_track(take, sys.argv[3])
    elif cmd == "rekey": finish_pose(take)
    elif cmd == "proof": cmd_proof(take)
    elif cmd == "cells": cmd_cells(take)
    elif cmd == "render": cmd_render(take, *(float(x) for x in sys.argv[3:5]))
    elif cmd == "glow": cmd_glow(take, int(sys.argv[3]), *sys.argv[4:5])
    elif cmd == "glowcheck": cmd_glowcheck(take, int(sys.argv[3]), *sys.argv[4:5])
    else: sys.exit(__doc__)
