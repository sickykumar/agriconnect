// src/components/kisan-alerts/WeatherWarningCard.jsx
import { useState, useEffect } from "react";
import { m, AnimatePresence } from "framer-motion";
import { 
  AlertTriangle, CloudRain, Thermometer, Snowflake, Wind, Sun, 
  Droplets, Compass, Eye, Sunrise, Sunset 
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";

const ICON_MAP = {
  heavy_rain: CloudRain,
  heat_wave: Thermometer,
  frost: Snowflake,
  strong_wind: Wind
};

const WEATHER_ALERTS_MOCK = {
  none: null,
  heavy_rain: {
    type: "heavy_rain",
    title: "Heavy Rain Warning",
    desc: "Severe downpour expected in the next 12 hours. Drainage channels must be cleared to prevent root waterlogging.",
    severity: "high",
    color: "from-blue-600 to-indigo-500",
    glow: "shadow-blue-500/20"
  },
  heat_wave: {
    type: "heat_wave",
    title: "Heat Wave Alert",
    desc: "Extreme heat warning active. High evapotranspiration. Increase soil watering frequencies and apply straw mulch.",
    severity: "critical",
    color: "from-orange-600 to-amber-500",
    glow: "shadow-orange-500/20"
  },
  frost: {
    type: "frost",
    title: "Frost Risk Warning",
    desc: "Sudden drop in evening temperature expected. High hazard to potatoes and tomatoes. Apply light overnight misting.",
    severity: "critical",
    color: "from-sky-600 to-cyan-500",
    glow: "shadow-sky-500/20"
  },
  strong_wind: {
    type: "strong_wind",
    title: "High Wind Hazard",
    desc: "Gale force winds expected due to local depression. Reinforce stake supports and delay pesticide sprays.",
    severity: "moderate",
    color: "from-emerald-600 to-teal-500",
    glow: "shadow-emerald-500/20"
  }
};

function WeatherWarningCard({ 
  activeWeatherKey, 
  setActiveWeatherKey, 
  weather, 
  weatherApiData, 
  location = "Nashik, Maharashtra", 
  showSimulator = false 
}) {
  const [localWeatherData, setLocalWeatherData] = useState(null);
  const [localWeatherKey, setLocalWeatherKey] = useState("none");

  const isControlled = !!weatherApiData;

  // Self-fetch weather if not provided as a prop (e.g. on Home page or Admin Panel)
  useEffect(() => {
    if (isControlled) return;

    const fetchWeather = async () => {
      try {
        const res = await api.get(`/weather?location=${encodeURIComponent(location)}`);
        if (res.data) {
          setLocalWeatherData(res.data);
          if (res.data.activeAlert && res.data.activeAlert !== "none") {
            setLocalWeatherKey(res.data.activeAlert);
          } else {
            setLocalWeatherKey("none");
          }
        }
      } catch (err) {
        console.error("Failed to self-fetch weather in WeatherWarningCard:", err);
      }
    };

    fetchWeather();
  }, [location, isControlled]);

  // Determine current active telemetry and warnings
  const currentData = isControlled ? weatherApiData : localWeatherData;
  const currentKey = isControlled ? activeWeatherKey : localWeatherKey;
  const currentWarning = isControlled ? weather : WEATHER_ALERTS_MOCK[currentKey];
  
  const WeatherIcon = currentWarning ? ICON_MAP[currentWarning.type] : null;

  return (
    <m.div 
      layout
      className="bg-white/40 dark:bg-gray-800/40 backdrop-blur-md border border-gray-200/50 dark:border-gray-700/30 rounded-3xl p-5 shadow-lg space-y-4 transition-all duration-300"
    >
      {/* Header Diagnostic Info */}
      <div className="flex justify-between items-center">
        <h4 className="font-extrabold text-sm text-gray-800 dark:text-gray-150 flex items-center gap-1.5">
          <AlertTriangle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Regional Climate Diagnostics</span>
        </h4>
        <span className="text-[9px] uppercase font-bold text-gray-400 tracking-wider">Live Met-Office Sync</span>
      </div>

      {/* Main Temperature Hero Row */}
      {currentData && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/70 dark:bg-gray-900/60 border border-gray-150/40 dark:border-gray-800/40 rounded-2xl p-4 shadow-inner">
          <div>
            <span className="text-[8px] uppercase font-bold text-gray-400 block">Monitoring Location</span>
            <span className="font-black text-sm text-gray-800 dark:text-gray-100 flex items-center gap-1.5 mt-0.5">
              📍 {currentData.location}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div>
              <span className="text-[8px] uppercase font-bold text-gray-400 block text-right sm:text-left">Temperature</span>
              <span className="font-black text-2xl text-emerald-600 dark:text-emerald-450 block mt-0.5">
                {currentData.temp}
              </span>
            </div>
            <div className="border-l border-gray-200 dark:border-gray-800 h-8 self-center"></div>
            <div>
              <span className="text-[8px] uppercase font-bold text-gray-400 block">Condition</span>
              <span className="font-extrabold text-xs text-gray-700 dark:text-gray-300 block mt-1 uppercase tracking-wider">
                {currentData.description}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Live Weather Metrics Grid */}
      {currentData && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          
          {/* Feels Like */}
          <div className="bg-white/60 dark:bg-gray-900/40 backdrop-blur-sm border border-white/20 dark:border-gray-800/45 rounded-2xl p-3 space-y-1 shadow-xs hover:border-emerald-500/35 transition-colors duration-300">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-[8px] uppercase font-bold tracking-wider">Thermal Index</span>
              <Thermometer className="w-3.5 h-3.5 text-amber-500" />
            </div>
            <div>
              <span className="block text-[8px] font-medium text-gray-450 dark:text-gray-400">Feels Like</span>
              <span className="font-extrabold text-sm text-gray-800 dark:text-gray-100">{currentData.feelsLike || currentData.temp}</span>
            </div>
          </div>

          {/* Humidity */}
          <div className="bg-white/60 dark:bg-gray-900/40 backdrop-blur-sm border border-white/20 dark:border-gray-800/45 rounded-2xl p-3 space-y-1 shadow-xs hover:border-emerald-500/35 transition-colors duration-300">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-[8px] uppercase font-bold tracking-wider">Moisture Content</span>
              <Droplets className="w-3.5 h-3.5 text-blue-500" />
            </div>
            <div>
              <span className="block text-[8px] font-medium text-gray-450 dark:text-gray-400">Humidity</span>
              <span className="font-extrabold text-sm text-gray-800 dark:text-gray-100">{currentData.humidity}</span>
            </div>
          </div>

          {/* Wind Speed */}
          <div className="bg-white/60 dark:bg-gray-900/40 backdrop-blur-sm border border-white/20 dark:border-gray-800/45 rounded-2xl p-3 space-y-1 shadow-xs hover:border-emerald-500/35 transition-colors duration-300">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-[8px] uppercase font-bold tracking-wider">Air Velocity</span>
              <Wind className="w-3.5 h-3.5 text-teal-500" />
            </div>
            <div>
              <span className="block text-[8px] font-medium text-gray-450 dark:text-gray-400">Wind Speed</span>
              <span className="font-extrabold text-sm text-gray-800 dark:text-gray-100">{currentData.windSpeed}</span>
            </div>
          </div>

          {/* Barometric Pressure */}
          <div className="bg-white/60 dark:bg-gray-900/40 backdrop-blur-sm border border-white/20 dark:border-gray-800/45 rounded-2xl p-3 space-y-1 shadow-xs hover:border-emerald-500/35 transition-colors duration-300">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-[8px] uppercase font-bold tracking-wider">Barometric</span>
              <Compass className="w-3.5 h-3.5 text-rose-500" />
            </div>
            <div>
              <span className="block text-[8px] font-medium text-gray-450 dark:text-gray-400">Pressure</span>
              <span className="font-extrabold text-sm text-gray-800 dark:text-gray-100">{currentData.pressure || "1012 hPa"}</span>
            </div>
          </div>

          {/* Visibility */}
          <div className="bg-white/60 dark:bg-gray-900/40 backdrop-blur-sm border border-white/20 dark:border-gray-800/45 rounded-2xl p-3 space-y-1 shadow-xs hover:border-emerald-500/35 transition-colors duration-300">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-[8px] uppercase font-bold tracking-wider">Atmospheric</span>
              <Eye className="w-3.5 h-3.5 text-indigo-500" />
            </div>
            <div>
              <span className="block text-[8px] font-medium text-gray-450 dark:text-gray-400">Visibility</span>
              <span className="font-extrabold text-sm text-gray-800 dark:text-gray-100">{currentData.visibility || "10.0 km"}</span>
            </div>
          </div>

          {/* Sunrise & Sunset */}
          <div className="bg-white/60 dark:bg-gray-900/40 backdrop-blur-sm border border-white/20 dark:border-gray-800/45 rounded-2xl p-3 space-y-1 shadow-xs col-span-2 md:col-span-1 hover:border-emerald-500/35 transition-colors duration-300">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-[8px] uppercase font-bold tracking-wider">Solar Cycle</span>
              <div className="flex gap-1">
                <Sunrise className="w-3.5 h-3.5 text-amber-500" />
                <Sunset className="w-3.5 h-3.5 text-orange-500" />
              </div>
            </div>
            <div className="flex justify-between gap-2">
              <div>
                <span className="block text-[7px] font-medium text-gray-450 dark:text-gray-400 uppercase">Sunrise</span>
                <span className="font-extrabold text-[11px] text-gray-800 dark:text-gray-100">{currentData.sunrise || "05:30 AM"}</span>
              </div>
              <div className="text-right">
                <span className="block text-[7px] font-medium text-gray-450 dark:text-gray-400 uppercase">Sunset</span>
                <span className="font-extrabold text-[11px] text-gray-800 dark:text-gray-100">{currentData.sunset || "06:45 PM"}</span>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* Weather Alert Display Banner */}
      <AnimatePresence mode="wait">
        {currentWarning ? (
          <m.div
            key={currentWarning.type}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`bg-gradient-to-r ${currentWarning.color} ${currentWarning.glow} shadow-lg rounded-2xl p-4 text-white space-y-2`}
          >
            <div className="flex items-center gap-2.5">
              <div className="bg-white/20 p-2 rounded-xl text-white">
                {WeatherIcon && <WeatherIcon className="w-5 h-5 animate-bounce" />}
              </div>
              <div>
                <h5 className="font-black text-xs leading-none">{currentWarning.title}</h5>
                <span className="text-[9px] font-bold bg-white/20 px-2 py-0.5 rounded-full uppercase tracking-wider mt-1 inline-block">
                  Severity: {currentWarning.severity}
                </span>
              </div>
            </div>
            <p className="text-[11px] text-white/90 leading-relaxed font-medium">
              {currentWarning.desc}
            </p>
          </m.div>
        ) : (
          <m.div
            key="clear"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-emerald-500/10 dark:bg-emerald-950/20 border border-emerald-500/20 dark:border-emerald-800/20 rounded-2xl p-4 flex items-center gap-3 text-emerald-700 dark:text-emerald-300"
          >
            <Sun className="w-6 h-6 text-emerald-600 dark:text-emerald-400 animate-spin animate-duration-10" style={{ animationDuration: "12s" }} />
            <div>
              <h5 className="font-extrabold text-xs">☀️ Normal Weather Conditions</h5>
              <p className="text-[10px] text-emerald-650/80 dark:text-emerald-400/80 font-medium">
                No severe agricultural weather hazards or micro-climate alerts active.
              </p>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      {/* Weather Simulation Control (Exclusive to Farmer Portal Dashboard tab) */}
      {showSimulator && isControlled && (
        <div className="bg-white/50 dark:bg-gray-900/30 border border-gray-150/45 dark:border-gray-800/40 rounded-2xl p-3 space-y-2">
          <span className="text-[9px] font-extrabold text-gray-400 dark:text-gray-450 uppercase tracking-wider block">
            🛠️ Reviewer Simulator: Toggle Weather Alert State
          </span>
          <div className="flex flex-wrap gap-1.5">
            {[
              { key: "none", label: "Clear" },
              { key: "heavy_rain", label: "Heavy Rain" },
              { key: "heat_wave", label: "Heat Wave" },
              { key: "frost", label: "Frost" },
              { key: "strong_wind", label: "Strong Wind" }
            ].map(opt => (
              <button
                key={opt.key}
                type="button"
                onClick={() => {
                  setActiveWeatherKey(opt.key);
                  toast(`Simulated ${opt.label} weather state`, { icon: "🌦️" });
                }}
                className={`text-[9px] font-bold px-2.5 py-1 rounded-lg border transition duration-200 cursor-pointer ${
                  currentKey === opt.key 
                    ? "bg-emerald-600 border-emerald-600 text-white shadow-xs" 
                    : "bg-white dark:bg-gray-850 border-gray-250 dark:border-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-750"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </m.div>
  );
}

export default WeatherWarningCard;
