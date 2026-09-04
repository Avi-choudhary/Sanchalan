"""Heatmap and real-time crowd density simulation engine."""

import math
import random
import time
from typing import List, Dict, Any, Optional

# 30 Curated GGSIPU Campus Facilities & Event Zones
ZONES_DATA: List[Dict[str, Any]] = [
    {"id": 1, "name": "New Auditorium and open theater", "lat": 28.596509022966824, "lon": 77.01885688600534, "capacity": 600, "peak_hour": 14},
    {"id": 2, "name": "anugoonj ground", "lat": 28.59391847780824, "lon": 77.01796639264731, "capacity": 1000, "peak_hour": 18},
    {"id": 3, "name": "usict hackathons", "lat": 28.59528440957632, "lon": 77.02009070210381, "capacity": 150, "peak_hour": 11},
    {"id": 4, "name": "d block parking", "lat": 28.595836370513094, "lon": 77.01908755592143, "capacity": 120, "peak_hour": 10},
    {"id": 5, "name": "canteen", "lat": 28.594791910784977, "lon": 77.01830904473543, "capacity": 250, "peak_hour": 13},
    {"id": 6, "name": "audi", "lat": 28.59472861879187, "lon": 77.01469409777745, "capacity": 400, "peak_hour": 15},
    {"id": 7, "name": "entrance", "lat": 28.593424795045042, "lon": 77.02214661528302, "capacity": 100, "peak_hour": 9},
    {"id": 8, "name": "dsw office", "lat": 28.594003260296727, "lon": 77.01703298394672, "capacity": 50, "peak_hour": 11},
    {"id": 9, "name": "b block parking", "lat": 28.594267321967454, "lon": 77.01911706019231, "capacity": 100, "peak_hour": 10},
    {"id": 10, "name": "c block parking", "lat": 28.594442185194698, "lon": 77.01872210493036, "capacity": 100, "peak_hour": 10},
    {"id": 11, "name": "backup generator", "lat": 28.59338416989073, "lon": 77.01914656450029, "capacity": 20, "peak_hour": 12},
    {"id": 12, "name": "tennis cort", "lat": 28.594220421093297, "lon": 77.01756699296752, "capacity": 60, "peak_hour": 17},
    {"id": 13, "name": "nescafe", "lat": 28.594462697966378, "lon": 77.01939491838739, "capacity": 80, "peak_hour": 16},
    {"id": 14, "name": "health centre", "lat": 28.59445563279248, "lon": 77.01955450981752, "capacity": 40, "peak_hour": 11},
    {"id": 15, "name": "mother dairy", "lat": 28.594662288934476, "lon": 77.0193560263582, "capacity": 60, "peak_hour": 16},
    {"id": 16, "name": "seminar hall", "lat": 28.595020256448894, "lon": 77.01988643319072, "capacity": 180, "peak_hour": 11},
    {"id": 17, "name": "library", "lat": 28.59490368163686, "lon": 77.01989380926118, "capacity": 300, "peak_hour": 14},
    {"id": 18, "name": "amphitheatre", "lat": 28.594160661350863, "lon": 77.0207568100166, "capacity": 250, "peak_hour": 17},
    {"id": 19, "name": "block a park-garden", "lat": 28.59331518972747, "lon": 77.02066427379464, "capacity": 150, "peak_hour": 16},
    {"id": 20, "name": "block A parking", "lat": 28.593836839457186, "lon": 77.01987704544626, "capacity": 120, "peak_hour": 9},
    {"id": 21, "name": "bridge C library", "lat": 28.59455042384151, "lon": 77.01940497667076, "capacity": 70, "peak_hour": 13},
    {"id": 22, "name": "students sitting zone", "lat": 28.595295796410078, "lon": 77.01825833232003, "capacity": 120, "peak_hour": 13},
    {"id": 23, "name": "helpdesk admission", "lat": 28.593438925530098, "lon": 77.0220929711048, "capacity": 80, "peak_hour": 10},
    {"id": 24, "name": "visitors parking", "lat": 28.59531060938683, "lon": 77.02165107717283, "capacity": 90, "peak_hour": 11},
    {"id": 25, "name": "vvip parking", "lat": 28.595547290528128, "lon": 77.02162291397929, "capacity": 30, "peak_hour": 12},
    {"id": 26, "name": "students parking", "lat": 28.596307963640825, "lon": 77.02037032236778, "capacity": 200, "peak_hour": 9},
    {"id": 27, "name": "convo building", "lat": 28.595911731351038, "lon": 77.02007259717323, "capacity": 500, "peak_hour": 15},
    {"id": 28, "name": "old convocation grnd", "lat": 28.59546044862692, "lon": 77.02100265313703, "capacity": 400, "peak_hour": 16},
    {"id": 29, "name": "gate 2", "lat": 28.5950000381662, "lon": 77.02191594530673, "capacity": 100, "peak_hour": 9},
    {"id": 30, "name": "motorcycle parking", "lat": 28.594497529047075, "lon": 77.02168393423908, "capacity": 150, "peak_hour": 9}
]


def calculate_live_crowd_density(simulated_hour: Optional[float] = None) -> Dict[str, Any]:
    """
    Computes real-time dynamic crowd occupancy across all 30 campus zones.
    If `simulated_hour` is provided (0.0 - 24.0), simulates crowd for that specific time.
    """
    if simulated_hour is not None:
        hour = simulated_hour
    else:
        current_time = time.localtime()
        hour = current_time.tm_hour + (current_time.tm_min / 60.0)

    dynamic_data = []

    for zone in ZONES_DATA:
        time_delta = hour - zone["peak_hour"]
        # Diurnal cosine curve model
        base_factor = (math.cos(time_delta * math.pi / 8.0) + 1.0) / 2.0
        noise = random.uniform(-0.08, 0.08)
        occupancy_ratio = max(0.05, min(0.98, base_factor + noise))

        current_count = int(zone["capacity"] * occupancy_ratio)
        occupancy_pct = round(occupancy_ratio * 100.0, 1)

        # Risk level determination
        if occupancy_pct >= 75.0:
            risk_level = "CRITICAL"
        elif occupancy_pct >= 45.0:
            risk_level = "HIGH"
        else:
            risk_level = "NORMAL"

        dynamic_data.append({
            "id": zone["id"],
            "zone_name": zone["name"],
            "lat": zone["lat"],
            "lon": zone["lon"],
            "current_count": current_count,
            "capacity": zone["capacity"],
            "occupancy_percentage": occupancy_pct,
            "risk_level": risk_level
        })

    return {
        "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
        "total_active_zones": len(dynamic_data),
        "zones": dynamic_data
    }
