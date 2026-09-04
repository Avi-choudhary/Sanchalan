import os
import geopandas as gpd
from sqlalchemy import create_engine
from dotenv import load_dotenv

load_dotenv()

# Build the database connection string from your .env values
DB_URL = (
    f"postgresql://{os.getenv('DB_USER')}:{os.getenv('DB_PASSWORD')}"
    f"@{os.getenv('DB_HOST')}:{os.getenv('DB_PORT')}/{os.getenv('DB_NAME')}"
)
engine = create_engine(DB_URL)

def load_locations():
    print("--- Loading locations into PostgreSQL ---")

    # Generate a bulletproof path to your GeoJSON file
    script_dir = os.path.dirname(os.path.abspath(__file__))
    file_path = os.path.join(script_dir, "..", "data", "processed", "campus_locations.geojson")

    # Read the GeoJSON file you built in Script 2
    gdf = gpd.read_file(file_path)

    # PostGIS expects the spatial column to be named 'geom' (matches schema.sql)
    gdf = gdf.rename(columns={"geometry": "geom"}).set_geometry("geom")

    # Drop the raw lat/lon columns since the database only wants the geometry column
    gdf = gdf.drop(columns=['lat', 'lon'])

    # Now send it to the database
    gdf.to_postgis("locations", engine, if_exists="append", index=False)
    
    print(f"✅ Loaded {len(gdf)} locations into the database")

if __name__ == "__main__":
    load_locations()