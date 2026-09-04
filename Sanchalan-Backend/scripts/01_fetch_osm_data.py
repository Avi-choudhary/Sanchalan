import os
import osmnx as ox

# Configure settings to use an open public Overpass mirror and custom User-Agent
ox.settings.http_user_agent = "SmartUrbanPlatform_HackathonProject (student-project@gsipu.ac.in)"
ox.settings.use_cache = True
# Switch to a reliable public Overpass mirror that doesn't trigger 403 blocks on scripts
ox.settings.overpass_endpoint = "https://overpass.private.coffee/api/interpreter"

def fetch_campus_network_by_point():
    print("--- Fetching OpenStreetMap Data via Point Radius ---")
    
    # Center coordinates of GGSIPU Dwarka campus
    center_point = (28.6096, 77.0369)
    radius_meters = 800  # expanded slightly to ensure clean road coverage

    print(f"Querying OpenStreetMap network around {center_point}...")
    graph = ox.graph_from_point(center_point, dist=radius_meters, network_type="walk")

    output_dir = "data/raw"
    os.makedirs(output_dir, exist_ok=True)
    output_path = os.path.join(output_dir, "campus_network.graphml")

    ox.save_graphml(graph, output_path)
    print(f"✅ Network successfully saved to: {output_path}")

if __name__ == "__main__":
    fetch_campus_network_by_point()