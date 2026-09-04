import os
import pandas as pd
import requests
from datetime import datetime
from sqlalchemy import create_engine
from dotenv import load_dotenv

load_dotenv()

DB_URL = (
    f"postgresql://{os.getenv('DB_USER')}:{os.getenv('DB_PASSWORD')}"
    f"@{os.getenv('DB_HOST')}:{os.getenv('DB_PORT')}/{os.getenv('DB_NAME')}"
)
engine = create_engine(DB_URL)

WEATHER_API_KEY = os.getenv("OPENWEATHER_API_KEY")
CITY = "Delhi"

def push_weather_record(temp, humidity, condition, description):
    """Pushes one weather entry into the live_weather_log table."""
    weather_info = {
        "timestamp": datetime.now(),
        "temperature_c": float(temp),
        "humidity_percent": int(humidity),
        "weather_condition": condition,
        "description": description
    }
    df = pd.DataFrame([weather_info])
    df.to_sql("live_weather_log", engine, if_exists="append", index=False)
    print(f"\n[UPDATED DATABASE] {condition} | {temp}°C | {humidity}% humidity")

def fetch_live_api():
    """Pulls real current weather and pushes it in."""
    url = f"http://api.openweathermap.org/data/2.5/weather?q={CITY}&appid={WEATHER_API_KEY}&units=metric"
    data = requests.get(url).json()
    push_weather_record(
        temp=data["main"]["temp"],
        humidity=data["main"]["humidity"],
        condition=data["weather"][0]["main"],
        description=data["weather"][0]["description"]
    )

def main():
    while True:
        print("\n=== WEATHER & SCENARIO CONTROL PANEL ===")
        print("1. Push Live Weather (OpenWeatherMap)")
        print("2. Simulate: Sudden Monsoon Rain / Thunderstorm")
        print("3. Simulate: Extreme Heatwave Alert")
        print("4. Simulate: Clear / Normal Conditions")
        print("5. Exit")

        choice = input("Select an option (1-5): ").strip()

        if choice == "1":
            fetch_live_api()
        elif choice == "2":
            push_weather_record(temp=24.0, humidity=96, condition="Heavy Rain", description="Flash downpour warning")
        elif choice == "3":
            push_weather_record(temp=44.5, humidity=30, condition="Extreme Heat", description="Severe heat index spike")
        elif choice == "4":
            push_weather_record(temp=30.0, humidity=50, condition="Clear", description="Ideal event conditions")
        elif choice == "5":
            break
        else:
            print("Invalid selection. Please enter 1-5.")

if __name__ == "__main__":
    main()