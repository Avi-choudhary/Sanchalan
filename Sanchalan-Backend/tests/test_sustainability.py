"""Unit tests for Sustainability, Utilities & Resource Optimization Engine."""

import unittest
from app.core.sustainability_engine import (
    calculate_requirements,
    calculate_sustainability_score,
    generate_single_zone_report,
    generate_multi_zone_reports,
    ZoneCapacity,
)


class TestSustainabilityEngine(unittest.TestCase):
    def test_calculate_requirements(self):
        turnout = 1000
        req = calculate_requirements("Z1", turnout)
        self.assertEqual(req.zone_id, "Z1")
        self.assertEqual(req.predicted_turnout, 1000)
        self.assertEqual(req.water_liters_required, 5000.0)
        self.assertEqual(req.toilets_required, 5)  # 1000 / 200 = 5
        self.assertEqual(req.power_kw_required, 60.0)  # 10 + 1000*0.05 = 60
        self.assertEqual(req.waste_kg_required, 150.0)  # 1000 * 0.15 = 150
        self.assertEqual(req.waste_bins_required, 3)  # 150 / 50 = 3

    def test_sustainability_score_with_capacity(self):
        req = calculate_requirements("Z1", 1000)
        # Fully covered capacity
        cap_good = ZoneCapacity(
            zone_id="Z1",
            water_liters_available=6000.0,
            toilets_available=10,
            power_kw_available=100.0,
            waste_bins_available=5,
        )
        score_good, flags_good = calculate_sustainability_score(req, cap_good)
        self.assertEqual(score_good, 100.0)
        self.assertEqual(len(flags_good), 0)

        # Deficit capacity
        cap_bad = ZoneCapacity(
            zone_id="Z1",
            water_liters_available=2500.0,  # 50% deficit
            toilets_available=2,           # deficit
            power_kw_available=30.0,       # 50% deficit
            waste_bins_available=1,        # deficit
        )
        score_bad, flags_bad = calculate_sustainability_score(req, cap_bad)
        self.assertLess(score_bad, 100.0)
        self.assertGreater(len(flags_bad), 0)

    def test_single_zone_report(self):
        cap = ZoneCapacity(
            zone_id="Z1",
            water_liters_available=5000.0,
            toilets_available=5,
            power_kw_available=60.0,
            waste_bins_available=3,
        )
        report = generate_single_zone_report("Z1", 1000, cap)
        self.assertEqual(report.water_gap, 0.0)
        self.assertEqual(report.toilet_gap, 0)
        self.assertEqual(report.sustainability_score, 100.0)

    def test_multi_zone_reports(self):
        zones = [
            {"zone_id": "Z1", "name": "Ground", "area_m2": 4000.0, "weight": 0.7, "max_capacity": 5000},
            {"zone_id": "Z2", "name": "Hall", "area_m2": 2000.0, "weight": 0.3, "max_capacity": 1000},
        ]
        total_turnout = 5000
        reports, avg_score = generate_multi_zone_reports(total_turnout, zones)
        self.assertEqual(len(reports), 2)
        self.assertGreaterEqual(avg_score, 0.0)
        self.assertLessEqual(avg_score, 100.0)

        # Total allocated turnout should match total
        total_allocated = sum(r.predicted_turnout for r in reports)
        self.assertAlmostEqual(total_allocated, total_turnout, delta=2)


if __name__ == "__main__":
    unittest.main()
