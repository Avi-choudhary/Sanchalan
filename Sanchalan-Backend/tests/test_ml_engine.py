"""Unit tests for ML Turnout, Spatial Density, Gate Flow & Risk Engine."""

import unittest
from app.schemas.event import EventInput, GISInput, ZoneInput, GateInput
from app.core.ml_engine import (
    predict_turnout,
    calculate_spatial_density,
    calculate_gate_flow,
    calculate_queue_dynamics,
    calculate_crowd_risk,
    generate_recommendation,
    evaluate_crowd_dynamics,
)


class TestMLEngine(unittest.TestCase):
    def setUp(self):
        self.sample_event = EventInput(
            registered_count=10000,
            vip_weight=1.0,
            event_category="festival",
            day_of_week=6,
            weather_score=0.9,
            event_duration_hours=4.0,
            arrival_window_minutes=60.0,
        )

        self.sample_zones = [
            ZoneInput(zone_id="Z1", name="Main Ground", area_m2=5000.0, weight=0.6, max_capacity=6000),
            ZoneInput(zone_id="Z2", name="Auditorium", area_m2=2000.0, weight=0.4, max_capacity=2500),
        ]

        self.sample_gates = [
            GateInput(gate_id="G1", width_m=6.0, is_active=True),
            GateInput(gate_id="G2", width_m=4.0, is_active=True),
        ]

        self.sample_gis = GISInput(
            zones=self.sample_zones,
            gates=self.sample_gates,
            corridors=[],
        )

    def test_turnout_prediction(self):
        turnout = predict_turnout(self.sample_event)
        self.assertGreater(turnout, 0)
        self.assertLessEqual(turnout, int(self.sample_event.registered_count * 1.2))
        self.assertGreaterEqual(turnout, int(self.sample_event.registered_count * 0.1))

    def test_zero_registered_count(self):
        event = EventInput(registered_count=0)
        self.assertEqual(predict_turnout(event), 0)

    def test_spatial_density_calculation(self):
        turnout = 8000
        zone_outputs, peak_density = calculate_spatial_density(turnout, self.sample_zones)
        self.assertEqual(len(zone_outputs), 2)
        self.assertGreater(peak_density, 0.0)

        # Check total population distribution
        total_pop = sum(z.population for z in zone_outputs)
        self.assertAlmostEqual(total_pop, turnout, delta=2)

    def test_gate_flow_calculation(self):
        turnout = 8000
        gate_outputs, total_cap, peak_rate, utilization, is_bottleneck = calculate_gate_flow(
            turnout, self.sample_gates, 60.0
        )
        self.assertEqual(len(gate_outputs), 2)
        self.assertGreater(total_cap, 0.0)
        self.assertGreater(peak_rate, 0.0)
        self.assertIsInstance(is_bottleneck, bool)

    def test_queue_dynamics(self):
        queue = calculate_queue_dynamics(
            peak_arrival_rate=500.0,
            total_gate_capacity=300.0,
            arrival_window_minutes=60.0,
            is_bottleneck=True
        )
        self.assertGreater(queue.max_queue_persons, 0)
        self.assertGreater(queue.est_wait_time_minutes, 0.0)

    def test_risk_scoring(self):
        risk_score, risk_level = calculate_crowd_risk(
            peak_density_psqm=4.5,
            peak_arrival_rate=800.0,
            total_gate_capacity=400.0,
            is_bottleneck=True
        )
        self.assertIn(risk_level, ["RED", "AMBER", "GREEN"])
        self.assertEqual(risk_level, "RED")

    def test_master_evaluation_pipeline(self):
        response = evaluate_crowd_dynamics(self.sample_event, self.sample_gis)
        self.assertGreater(response.predicted_turnout, 0)
        self.assertIsNotNone(response.spatial)
        self.assertIsNotNone(response.gate_flow)
        self.assertIsNotNone(response.queue)
        self.assertIsNotNone(response.recommendation)


if __name__ == "__main__":
    unittest.main()
