import pandas as pd
import folium

# Load the locations you just saved
df = pd.read_csv("../data/processed/campus_locations.csv")

# Center the map on the average position of all your points
m = folium.Map(location=[df.lat.mean(), df.lon.mean()], zoom_start=17)

# Drop a pin for every location
for _, row in df.iterrows():
    folium.Marker(
        [row.lat, row.lon],
        popup=row["name"],
        tooltip=row["type"]
    ).add_to(m)

# Save as an interactive HTML file
m.save("../data/check_map.html")
print("✅ Open data/check_map.html in your browser to verify")