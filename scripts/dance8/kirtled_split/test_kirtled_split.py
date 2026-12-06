"""python3 -I -m unittest discover -s scripts/dance8/kirtled_split  (numpy only)"""
import json, os, sys, unittest
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kirtled_split import beat_grid, vocal_pauses, plan_segments, apply_hand_keys, pad_cells, R_KN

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


if __name__ == "__main__":
    unittest.main()
