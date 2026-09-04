import os
import pandas as pd
import geopandas as gpd
from shapely.geometry import Point

def generate_location_data():
    print("--- Stage 2: Processing Campus Locations ---")
    
    # Step 1: Your real, manually-collected coordinates formatted as a list of dictionaries
    locations = [
        {"name": "New Auditorium and Open Theater", "type": "venue", "lat": 28.596509, "lon": 77.018857},
        {"name": "Anugoonj Ground", "type": "event_ground", "lat": 28.593918, "lon": 77.017966},
        {"name": "USICT Hackathons", "type": "venue", "lat": 28.595284, "lon": 77.020091},
        {"name": "D Block Parking", "type": "parking", "lat": 28.595836, "lon": 77.019088},
        {"name": "Main Canteen", "type": "food", "lat": 28.594792, "lon": 77.018309},
        {"name": "Main Auditorium", "type": "venue", "lat": 28.594729, "lon": 77.014694},
        {"name": "Main Entrance (Gate 1)", "type": "gate", "lat": 28.593425, "lon": 77.022147},
        {"name": "DSW Office", "type": "admin", "lat": 28.594003, "lon": 77.017033},
        {"name": "B Block Parking", "type": "parking", "lat": 28.594267, "lon": 77.019117},
        {"name": "C Block Parking", "type": "parking", "lat": 28.594442, "lon": 77.018722},
        {"name": "Backup Generator", "type": "infrastructure", "lat": 28.593384, "lon": 77.019147},
        {"name": "Tennis Court", "type": "sports", "lat": 28.594220, "lon": 77.017567},
        {"name": "Nescafe", "type": "food", "lat": 28.594463, "lon": 77.019395},
        {"name": "Health Centre", "type": "emergency", "lat": 28.594456, "lon": 77.019555},
        {"name": "Mother Dairy", "type": "food", "lat": 28.594662, "lon": 77.019356},
        {"name": "Seminar Hall", "type": "venue", "lat": 28.595020, "lon": 77.019886},
        {"name": "Library", "type": "academic", "lat": 28.594904, "lon": 77.019894},
        {"name": "Amphitheatre", "type": "venue", "lat": 28.594161, "lon": 77.020757},
        {"name": "Block A Park/Garden", "type": "recreation", "lat": 28.593315, "lon": 77.020664},
        {"name": "Block A Parking", "type": "parking", "lat": 28.593837, "lon": 77.019877},
        {"name": "Bridge C Library", "type": "landmark", "lat": 28.594550, "lon": 77.019405},
        {"name": "Students Sitting Zone", "type": "recreation", "lat": 28.595296, "lon": 77.018258},
        {"name": "Admission Helpdesk", "type": "helpdesk", "lat": 28.593439, "lon": 77.022093},
        {"name": "Visitors Parking", "type": "parking", "lat": 28.595311, "lon": 77.021651},
        {"name": "VVIP Parking", "type": "parking", "lat": 28.595547, "lon": 77.021623},
        {"name": "Students Parking", "type": "parking", "lat": 28.596308, "lon": 77.020370},
        {"name": "Convocation Building", "type": "venue", "lat": 28.595912, "lon": 77.020073},
        {"name": "Old Convocation Ground", "type": "event_ground", "lat": 28.595460, "lon": 77.021003},
        {"name": "Gate 2", "type": "gate", "lat": 28.595000, "lon": 77.021916},
        {"name": "Motorcycle Parking", "type": "parking", "lat": 28.594498, "lon": 77.021684}
    ]

    # Ensure output directories exist
    script_dir = os.path.dirname(os.path.abspath(__file__))
    output_dir = os.path.join(script_dir, "..", "data", "processed")
    os.makedirs(output_dir, exist_ok=True)

    # Output paths
    csv_path = os.path.join(output_dir, "campus_locations.csv")
    geojson_path = os.path.join(output_dir, "campus_locations.geojson")

    # Step 2: Turn it into a plain table
    df = pd.DataFrame(locations)
    df.to_csv(csv_path, index=False)

    # Step 3: Turn it into a proper spatial file (GeoJSON)
    # The EPSG:4326 coordinate reference system is standard for GPS (latitude/longitude)
    gdf = gpd.GeoDataFrame(
        df,
        geometry=[Point(xy) for xy in zip(df.lon, df.lat)],
        crs="EPSG:4326"
    )
    gdf.to_file(geojson_path, driver="GeoJSON")

    print(f"✅ Saved {len(df)} mapped locations!")
    print(f"📄 CSV output: {csv_path}")
    print(f"🗺️ GeoJSON output: {geojson_path}")

if __name__ == "__main__":
    generate_location_data()