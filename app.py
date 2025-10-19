from flask import Flask, render_template, request, jsonify
import requests

app = Flask(__name__)

# Replace with your OpenWeatherMap API key
API_KEY = "YOUR_API_KEY_HERE"

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/weather", methods=["POST"])
def weather():
    city = request.form.get("city").strip()

    if not city:
        return jsonify({"error": "Please enter a city name"})

    # Step 1: Convert city name to latitude and longitude
    geo_url = f"YOUR_API_URL_HERE?q={city}&limit=1&appid={API_KEY}"
    geo_data = requests.get(geo_url).json()

    if not geo_data:
        return jsonify({"error": "City not found"})

    lat = geo_data[0]["lat"]
    lon = geo_data[0]["lon"]

    # Step 2: Fetch current weather
    weather_url = f"YOUR_API_URL_HERE?lat={lat}&lon={lon}&appid={API_KEY}&units=metric"
    weather_data = requests.get(weather_url).json()

    if weather_data.get("cod") != 200:
        return jsonify({"error": weather_data.get("message", "Could not fetch weather")})

    # Extract info
    weather_info = {
        "city": weather_data["name"],
        "temp": weather_data["main"]["temp"],
        "description": weather_data["weather"][0]["description"],
        "icon": weather_data["weather"][0]["icon"]
    }

    return jsonify(weather_info)

if __name__ == "__main__":
    app.run(debug=True)
