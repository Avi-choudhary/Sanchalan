import os
import requests
from dotenv import load_dotenv

# Load variables from the .env file into the environment
load_dotenv()

API_KEY = os.getenv("OPENWEATHER_API_KEY")
CITY = "Delhi"

def get_current_weather():
    """Fetches real-time current weather for the given city."""
    url = f"http://api.openweathermap.org/data/2.5/weather?q={CITY}&appid={API_KEY}&units=metric"
    response = requests.get(url)
    data = response.json()

    weather = {
        "temperature": data["main"]["temp"],
        "condition": data["weather"][0]["main"],
        "humidity": data["main"]["humidity"],
        "description": data["weather"][0]["description"]
    }
    return weather

if __name__ == "__main__":
    print("--- Testing Weather Service ---")
    result = get_current_weather()
    print(result)