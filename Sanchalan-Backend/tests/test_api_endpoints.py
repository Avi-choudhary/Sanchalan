"""API Integration and Endpoint Verification Tests."""

import unittest
from starlette.testclient import TestClient
from app.main import app


class TestAPIEndpoints(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)

    def test_root(self):
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "online")
        self.assertIn("endpoints", data)

    def test_health(self):
        response = self.client.get("/health")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "healthy")

    def test_gis_locations(self):
        response = self.client.get("/api/v1/gis/locations")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIsInstance(data, list)
        self.assertGreater(len(data), 0)
        self.assertIn("lat", data[0])
        self.assertIn("lon", data[0])

    def test_gis_zones(self):
        response = self.client.get("/api/v1/gis/zones")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIsInstance(data, list)
        self.assertGreater(len(data), 0)
        self.assertIn("zone_id", data[0])

    def test_gis_boundaries(self):
        response = self.client.get("/api/v1/gis/boundaries")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data.get("type"), "FeatureCollection")

    def test_gis_simulation_input(self):
        response = self.client.get("/api/v1/gis/simulation-input")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("event", data)
        self.assertIn("gis", data)

    def test_heatmap_crowd_density(self):
        response = self.client.get("/api/v1/heatmap/crowd-density")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["total_active_zones"], 30)
        self.assertEqual(len(data["zones"]), 30)
        self.assertIn("occupancy_percentage", data["zones"][0])

    def test_legacy_crowd_density(self):
        response = self.client.get("/api/crowd-density")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["total_active_zones"], 30)

    def test_evaluate_event(self):
        payload = {
            "event": {
                "registered_count": 8000,
                "vip_weight": 1.0,
                "event_category": "festival",
                "day_of_week": 6,
                "weather_score": 0.95,
                "event_duration_hours": 4.0,
                "arrival_window_minutes": 60.0
            },
            "gis": {
                "zones": [
                    {"zone_id": "Z1", "name": "Event Ground", "area_m2": 8000.0, "weight": 0.5, "max_capacity": 10000},
                    {"zone_id": "Z2", "name": "Auditorium", "area_m2": 2500.0, "weight": 0.5, "max_capacity": 3000}
                ],
                "gates": [
                    {"gate_id": "G1", "width_m": 6.0, "is_active": True},
                    {"gate_id": "G2", "width_m": 4.0, "is_active": True}
                ],
                "corridors": []
            }
        }
        response = self.client.post("/api/v1/evaluate/", json=payload)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("predicted_turnout", data)
        self.assertIn("spatial", data)
        self.assertIn("gate_flow", data)
        self.assertIn("queue", data)
        self.assertIn("recommendation", data)

    def test_evaluate_member5(self):
        payload = {
            "event": {
                "registered_count": 5000,
                "vip_weight": 1.0,
                "event_category": "concert",
                "day_of_week": 5,
                "weather_score": 1.0,
                "event_duration_hours": 3.0,
                "arrival_window_minutes": 45.0
            }
        }
        response = self.client.post("/api/v1/evaluate/member5", json=payload)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("predicted_turnout", data)

    def test_evaluate_comprehensive(self):
        payload = {
            "event": {
                "registered_count": 5000,
                "vip_weight": 1.0,
                "event_category": "conference",
                "day_of_week": 2,
                "weather_score": 1.0,
                "event_duration_hours": 3.0,
                "arrival_window_minutes": 60.0
            },
            "gis": {
                "zones": [
                    {"zone_id": "Z1", "name": "Main Hall", "area_m2": 3000.0, "weight": 1.0, "max_capacity": 4000}
                ],
                "gates": [
                    {"gate_id": "G1", "width_m": 5.0, "is_active": True}
                ],
                "corridors": []
            }
        }
        response = self.client.post("/api/v1/evaluate/comprehensive", json=payload)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("crowd_dynamics", data)
        self.assertIn("sustainability", data)

    def test_simulation_run(self):
        payload = {
            "event": {
                "registered_count": 12000,
                "vip_weight": 1.2,
                "event_category": "sports",
                "day_of_week": 6,
                "weather_score": 0.8,
                "event_duration_hours": 5.0,
                "arrival_window_minutes": 60.0
            },
            "gis": {
                "zones": [
                    {"zone_id": "Z1", "name": "Stadium Ground", "area_m2": 10000.0, "weight": 1.0, "max_capacity": 15000}
                ],
                "gates": [
                    {"gate_id": "G1", "width_m": 4.0, "is_active": True}
                ],
                "corridors": []
            }
        }
        response = self.client.post("/api/v1/simulation/run", json=payload)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("predicted_turnout", data)

    def test_sustainability_single_zone(self):
        payload = {
            "zone_id": "Z001",
            "predicted_turnout": 3000,
            "capacity": {
                "water_liters_available": 15000.0,
                "toilets_available": 15,
                "power_kw_available": 160.0,
                "waste_bins_available": 10
            }
        }
        response = self.client.post("/api/v1/sustainability/report", json=payload)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["zone_id"], "Z001")
        self.assertIn("sustainability_score", data)
        self.assertIn("required", data)

    def test_sustainability_multi_zone(self):
        payload = {
            "predicted_turnout": 6000,
            "zones": [
                {
                    "zone_id": "Z001",
                    "name": "Anugoonj Main Ground",
                    "area_m2": 8208.06,
                    "weight": 0.7,
                    "zone_type": "VENUE_GROUND",
                    "max_capacity": 16416,
                    "current_occupancy": 500
                },
                {
                    "zone_id": "Z002",
                    "name": "Old Convocation Ground",
                    "area_m2": 3902.13,
                    "weight": 0.3,
                    "zone_type": "VENUE_GROUND",
                    "max_capacity": 7804,
                    "current_occupancy": 200
                }
            ]
        }
        response = self.client.post("/api/v1/sustainability/report/multi-zone", json=payload)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(len(data["zone_reports"]), 2)
        self.assertIn("overall_sustainability_score", data)

    def test_weather_endpoints(self):
        # 1. Get latest
        get_res = self.client.get("/api/v1/weather/latest")
        self.assertEqual(get_res.status_code, 200)
        self.assertIn("temperature_c", get_res.json())

        # 2. Inject simulated weather
        inject_payload = {
            "temperature_c": 38.5,
            "humidity_percent": 85,
            "weather_condition": "Thunderstorm",
            "description": "Severe storm simulated"
        }
        inject_res = self.client.post("/api/v1/weather/inject", json=inject_payload)
        self.assertEqual(inject_res.status_code, 200)
        injected = inject_res.json()
        self.assertEqual(injected["temperature_c"], 38.5)
        self.assertEqual(injected["weather_condition"], "Thunderstorm")

        # 3. Reset
        reset_res = self.client.post("/api/v1/weather/reset")
        self.assertEqual(reset_res.status_code, 200)


if __name__ == "__main__":
    unittest.main()
