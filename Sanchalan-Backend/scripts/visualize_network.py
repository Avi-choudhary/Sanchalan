import folium
import osmnx as ox
import pandas as pd

graph = ox.load_graphml("../data/raw/campus_network.graphml")
df = pd.read_csv("../data/processed/campus_locations.csv")

# Start from the road network as a folium map
m = ox.plot_graph_folium(graph, popup_attribute="name", edge_color="orange", edge_width=2)

# Layer your location pins on top
for _, row in df.iterrows():
    folium.Marker([row.lat, row.lon], popup=row["name"], tooltip=row["type"],
                  icon=folium.Icon(color="red")).add_to(m)

m.save("../data/combined_map.html")
print("✅ Saved combined_map.html")