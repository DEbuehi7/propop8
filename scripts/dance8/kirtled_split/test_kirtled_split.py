"""python3 -I -m unittest discover -s scripts/dance8/kirtled_split  (numpy only)"""
import json, os, sys, unittest
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kirtled_split import beat_grid, vocal_pauses, plan_segments, apply_hand_keys, pad_cells, R_KN, planted_mask, cell_under, contact_runs, apply_contact_keys, lit_frames

HERE = os.path.dirname(os.path.abspath(__file__))


class TimingTests(unittest.TestCase):
    def test_beat_grid_recovers_tempo_and_phase(self):
        t = np.arange(0, 60, 1 / 200); ibi = 60 / 117.5; t0 = 0.31
        env = np.exp(-((((t - t0) % ibi) / 0.01) ** 2))
        got, grid, coh = beat_grid(env, t, 60, 60 / 119, 60 / 116)
        self.assertAlmostEqual(got, ibi, places=4)
        self.assertAlmostEqual(grid[0], t0, delta=0.01)
        self.assertGreater(coh, 0.9)

    def test_vocal_pauses_finds_only_long_gaps(self):
        t = np.arange(0, 10, 0.01); db = np.full_like(t, -80.0)
        for a, b in ((1, 2), (2.2, 3), (4, 5)): db[(t >= a) & (t < b)] = -10
        gaps = vocal_pauses(db, t, 20, 0.12, 0.08, 0.45)
        self.assertEqual(len(gaps), 1)
        self.assertAlmostEqual(gaps[0][0], 3.0, places=1); self.assertAlmostEqual(gaps[0][1], 4.0, places=1)

    def test_plan_pins_dips_to_beats_and_stays_in_bounds(self):
        ibi = 0.5; grid = np.arange(0, 60, ibi); src = 5.0
        segs = plan_segments(grid, 2, [[1.3, 3.1], [2.4], [], [4.0]], 10, src, ibi)
        self.assertGreater(len(segs), 8)
        self.assertEqual([s["clip"] for s in segs[:5]], [0, 1, 2, 3, 0])
        for s in segs:
            an = s["anchors"]
            self.assertEqual(an[0][1], 0.0); self.assertEqual(an[-1][1], src)
            self.assertAlmostEqual(s["t1"] - s["t0"], 10 * ibi)
            for ta, _ in an[1:-1]: self.assertAlmostEqual(min(abs(grid - ta)), 0.0)
            for (ta, sa), (tb, sb) in zip(an, an[1:]):
                self.assertGreater(tb, ta)
                if len(an) > 2: self.assertTrue(0.6 <= (sb - sa) / (tb - ta) <= 1.6 or (tb, sb) == tuple(an[-1]))

    def test_hand_keys_replace_then_blend_back(self):
        k = np.zeros((40, 17, 3)); k[:, R_KN, :2] = 100
        apply_hand_keys(k, {"10": {"r_knee": [300, 300]}, "20": {"r_knee": [300, 300]}}, 5, 30)
        self.assertEqual(k[15, R_KN, 0], 300)
        self.assertEqual(k[4, R_KN, 0], 100)
        self.assertTrue(100 < k[25, R_KN, 0] < 300)

    def test_siren_take_pad_has_three_arms_of_cells(self):
        take = json.load(open(os.path.join(HERE, "takes", "siren-edo-the-legacy.json")))
        cells, outline = pad_cells(take["pad"])
        self.assertEqual(len(cells), 10 + 10 + 9 + 1)
        self.assertEqual(len(outline), 11)
        for h in take["hand_keys"]: self.assertTrue(h["why"])


class GlowContactTests(unittest.TestCase):
    def test_runs_never_slide_to_a_neighbour(self):
        runs, short = contact_runs([3, 3, 3, 3, 3, 4, 4, 4, 4, 4], 4, 2)
        self.assertEqual(runs, [(0, 4, 3), (5, 9, 4)])      # two contacts, each hard on and hard off
        self.assertEqual(short, [])

    def test_short_runs_are_reported_not_lit(self):
        runs, short = contact_runs([-1, 2, 2, -1, -1, 5, 5, 5, 5, 5], 4, 0)
        self.assertEqual(runs, [(5, 9, 5)])
        self.assertEqual(short, [(1, 2, 2)])

    def test_a_flicker_inside_one_cell_is_bridged_but_a_lift_is_not(self):
        runs, _ = contact_runs([1, 1, 1, -1, 1, 1, 1], 4, 2)
        self.assertEqual(runs, [(0, 6, 1)])
        runs, _ = contact_runs([1, 1, 1, 1, -1, -1, -1, -1, 1, 1, 1, 1], 4, 2)
        self.assertEqual(runs, [(0, 3, 1), (8, 11, 1)])

    def test_lit_frames_is_exactly_the_runs(self):
        lit = lit_frames({"a": [(0, 1, 7)], "b": [(1, 2, 8)]}, 4)
        self.assertEqual(lit, [{7}, {7, 8}, {8}, set()])

    def test_planted_needs_a_still_confident_window(self):
        pts = np.zeros((9, 2)); pts[6:, 0] = np.arange(3) * 30
        conf = np.ones(9)
        got = planted_mask(pts, conf, 3, 5)
        self.assertTrue(got[1] and got[2]); self.assertFalse(got[7])
        self.assertFalse(planted_mask(pts, np.zeros(9), 3, 5).any())

    def test_cell_under_needs_enough_of_the_box(self):
        lab = -np.ones((40, 40), int); lab[:, :20] = 0; lab[:, 20:] = 1
        self.assertEqual(cell_under(lab, (5, 20), 4, 0.25), 0)
        self.assertEqual(cell_under(lab, (35, 20), 4, 0.25), 1)
        self.assertEqual(cell_under(-np.ones((40, 40), int), (20, 20), 4, 0.25), -1)

    def test_keys_replace_the_tracker_for_that_limb_only(self):
        keys = [{"clip": 1, "limb": "left_foot", "frames": [1, 3], "cell_at": [5, 5], "why": "read from frames"},
                {"clip": 2, "limb": "left_foot", "frames": [0, 9], "cell_at": [5, 5], "why": "other clip"}]
        ids = np.full(6, 9)
        keyed, notes = apply_contact_keys(ids, keys, "left_foot", 1, lambda p: 4)
        self.assertTrue(keyed); self.assertEqual(list(ids), [-1, 4, 4, 4, -1, -1]); self.assertEqual(len(notes), 1)
        ids = np.full(6, 9)
        keyed, _ = apply_contact_keys(ids, keys, "right_foot", 1, lambda p: 4)
        self.assertFalse(keyed); self.assertEqual(list(ids), [9] * 6)

    def test_a_key_pointing_at_no_cell_stops_the_run(self):
        keys = [{"clip": 1, "limb": "left_hand", "frames": [0, 1], "cell_at": [1, 1], "why": "x"}]
        with self.assertRaises(SystemExit):
            apply_contact_keys(np.zeros(3, int), keys, "left_hand", 1, lambda p: None)


if __name__ == "__main__":
    unittest.main()
