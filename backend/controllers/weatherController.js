// controllers/weatherController.js
// ─────────────────────────────────────────────────────────────
// Weather API Controller (Expanded telemetry & mock fallbacks)
// ─────────────────────────────────────────────────────────────

/**
 * Fetch weather diagnostics for the farmer's location.
 * GET /api/weather?location=city_or_address
 */
async function getWeatherData(req, res) {
  try {
    const location = req.query.location || "Nashik, Maharashtra";
    const apiKey = process.env.OPENWEATHER_API_KEY;

    // Graceful Fallback if OpenWeather API key is not configured
    if (!apiKey) {
      console.log(`⚠️ OpenWeather API key missing. Returning agricultural weather simulation for: ${location}`);
      const mockResult = generateMockWeather(location);
      return res.json(mockResult);
    }

    // Address Fallback Loop: try each part of the address until OpenWeather finds one
    let queryLocs = [location];
    if (location.includes(",")) {
      queryLocs = location.split(",").map(p => p.trim()).filter(Boolean);
    }

    let data = null;
    let responseOk = false;

    for (let qLoc of queryLocs) {
      // Remove any numeric zip/postal codes (e.g. "West Bengal 712123" -> "West Bengal")
      const cleanLoc = qLoc.replace(/\d+/g, "").trim();
      if (!cleanLoc || cleanLoc.length < 2) continue;

      const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cleanLoc)}&appid=${apiKey}&units=metric`;
      try {
        const response = await fetch(url);
        if (response.ok) {
          data = await response.json();
          responseOk = true;
          break; // Stop at the first segment that successfully resolves
        }
      } catch (err) {
        console.error("Fetch segment attempt failed:", err.message);
      }
    }

    // Default to mock data only if none of the address segments resolve
    if (!responseOk || !data) {
      console.warn(`⚠️ OpenWeather API could not resolve any address segment for: "${location}". Using fallback simulation.`);
      return res.json(generateMockWeather(location));
    }

    // Parse weather telemetry and check for agricultural alerts
    const temp = data.main.temp;
    const feelsLike = data.main.feels_like;
    const pressure = data.main.pressure;
    const visibility = (data.visibility || 10000) / 1000; // Convert meters to km
    const windSpeed = data.wind.speed * 3.6; // Convert m/s to km/h
    const humidity = data.main.humidity;
    const description = data.weather[0]?.description || "clear sky";
    const condition = data.weather[0]?.main || "Clear";

    const formatTime = (ts) => {
      if (!ts) return "N/A";
      const date = new Date(ts * 1000);
      return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
    };

    const sunrise = formatTime(data.sys?.sunrise);
    const sunset = formatTime(data.sys?.sunset);

    let activeAlert = "none";
    
    // Evaluate crop danger levels
    if (temp <= 3) {
      activeAlert = "frost";
    } else if (temp >= 40) {
      activeAlert = "heat_wave";
    } else if (windSpeed >= 35) {
      activeAlert = "strong_wind";
    } else if (condition.toLowerCase().includes("rain") || condition.toLowerCase().includes("thunderstorm")) {
      activeAlert = "heavy_rain";
    }

    res.json({
      location: data.name || location,
      temp: `${temp.toFixed(1)}°C`,
      feelsLike: `${feelsLike.toFixed(1)}°C`,
      pressure: `${pressure} hPa`,
      visibility: `${visibility.toFixed(1)} km`,
      humidity: `${humidity}%`,
      windSpeed: `${windSpeed.toFixed(1)} km/h`,
      sunrise,
      sunset,
      description: description.charAt(0).toUpperCase() + description.slice(1),
      activeAlert,
      rawCondition: condition
    });
  } catch (error) {
    console.error("❌ Weather controller error:", error.message);
    res.json(generateMockWeather(req.query.location || "Nashik"));
  }
}

// Generates high-fidelity simulated weather logs when API offline or missing key
function generateMockWeather(location) {
  // Extract city/clean name
  const cleanLoc = location.split(",")[0].trim();
  
  // Deterministic simulation based on location string length
  const hash = cleanLoc.length;
  const temp = 22 + (hash % 15); // 22°C to 37°C
  const feelsLike = temp + (hash % 3) - 1; // 21°C to 39°C
  const humidity = 40 + (hash % 45); // 40% to 85%
  const windSpeed = 5 + (hash % 35); // 5 to 40 km/h
  const pressure = 1008 + (hash % 12); // 1008 to 1020 hPa
  const visibility = 8 + (hash % 3); // 8 to 11 km
  
  let activeAlert = "none";
  let description = "Clear sunny skies";

  if (hash % 5 === 0) {
    activeAlert = "heavy_rain";
    description = "Heavy convective showers";
  } else if (hash % 5 === 1) {
    activeAlert = "heat_wave";
    description = "Scorching solar heatwave";
  } else if (hash % 5 === 2) {
    activeAlert = "frost";
    description = "Chilling nocturnal frost";
  } else if (hash % 5 === 3) {
    activeAlert = "strong_wind";
    description = "High wind depression gusts";
  }

  return {
    location: cleanLoc,
    temp: `${temp}°C`,
    feelsLike: `${feelsLike}°C`,
    pressure: `${pressure} hPa`,
    visibility: `${visibility} km`,
    humidity: `${humidity}%`,
    windSpeed: `${windSpeed} km/h`,
    sunrise: "05:32 AM",
    sunset: "06:48 PM",
    description,
    activeAlert,
    isMock: true
  };
}

module.exports = { getWeatherData };
