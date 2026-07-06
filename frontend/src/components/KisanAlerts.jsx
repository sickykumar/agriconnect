// src/components/KisanAlerts.jsx
import { useState, useEffect } from "react";
import { m } from "framer-motion";
import { Sprout, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";

// Import data and modular child cards
import { CROP_DATA, WEATHER_ALERTS } from "./kisan-alerts/mockData";
import WeatherWarningCard from "./kisan-alerts/WeatherWarningCard";
import SmartWaterAlertCard from "./kisan-alerts/SmartWaterAlertCard";
import CropAdvisoryCard from "./kisan-alerts/CropAdvisoryCard";
import CropHealthCard from "./kisan-alerts/CropHealthCard";
import GovtSchemesCard from "./kisan-alerts/GovtSchemesCard";
import AlertTimelineCard from "./kisan-alerts/AlertTimelineCard";

function KisanAlerts({ user }) {
  const [selectedCrop, setSelectedCrop] = useState("wheat");
  const [activeWeatherKey, setActiveWeatherKey] = useState("heavy_rain");
  const [syncing, setSyncing] = useState(false);
  const [soilMoistureVal, setSoilMoistureVal] = useState("");
  const [cropHealthScore, setCropHealthScore] = useState(0);
  const [advisoryList, setAdvisoryList] = useState([]);
  
  // Real weather info from OpenWeather API integration
  const [weatherApiData, setWeatherApiData] = useState(null);

  // 1. Fetch live agricultural weather based on Farmer KYC farmAddress
  const fetchLiveWeather = async () => {
    try {
      const location = user?.farmAddress || "Nashik, Maharashtra";
      const res = await api.get(`/weather?location=${encodeURIComponent(location)}`);
      if (res.data) {
        setWeatherApiData(res.data);
        if (res.data.activeAlert && res.data.activeAlert !== "none") {
          setActiveWeatherKey(res.data.activeAlert);
        } else {
          setActiveWeatherKey("none");
        }
      }
    } catch (err) {
      console.error("Failed to load live weather from server:", err);
    }
  };

  // 2. Fetch AI crop advisories from Google Gemini API endpoint
  const generateAiAdvisory = async (cropName, moisture, weatherStatus) => {
    try {
      const res = await api.post("/advisory/generate", {
        cropType: cropName,
        soilMoisture: moisture,
        weatherStatus
      });
      if (res.data?.advisories) {
        const mapped = res.data.advisories.map((text, idx) => ({
          id: `${selectedCrop}-ai-adv-${idx}`,
          text,
          status: "pending"
        }));
        setAdvisoryList(mapped);
      }
    } catch (err) {
      console.error("Failed to load Gemini AI crop advisory:", err);
    }
  };

  // 3. Trigger Twilio SMS warning notifications when hazards are active
  const triggerSmsAlert = async (alertType) => {
    if (alertType === "none" || !user?.phone) return;
    try {
      const msg = `🌿 AgriConnect Alert: Critical ${alertType.toUpperCase().replace("_", " ")} warning detected for your crop zone in ${user?.farmAddress || "your area"}. Check your panel dashboard for AI-guided mitigation.`;
      await api.post("/advisory/notify", {
        phone: user.phone,
        message: msg
      });
      toast.success(`SMS hazard alert triggered to: ${user.phone}`);
    } catch (err) {
      console.error("Failed to dispatch Twilio alert SMS:", err);
    }
  };

  // Trigger weather loading on mount and farmAddress change
  useEffect(() => {
    fetchLiveWeather();
  }, [user?.farmAddress]);

  // Sync crop telemetry and fetch Gemini AI advice
  useEffect(() => {
    const data = CROP_DATA[selectedCrop];
    if (data) {
      setSoilMoistureVal(data.soilMoisture);
      setCropHealthScore(data.healthScore);
      
      // Request AI recommendations matching current moisture & weather state
      generateAiAdvisory(data.name, data.soilMoisture, activeWeatherKey);
    }
  }, [selectedCrop, activeWeatherKey]);

  // Dispatch SMS when weather hazard key is switched or triggered
  useEffect(() => {
    if (activeWeatherKey && activeWeatherKey !== "none") {
      triggerSmsAlert(activeWeatherKey);
    }
  }, [activeWeatherKey]);

  // Simulated IoT Sensor synchronization
  function handleSyncTelemetry() {
    setSyncing(true);
    setTimeout(() => {
      const originalMoisture = parseInt(CROP_DATA[selectedCrop].soilMoisture);
      const randomMoisture = Math.min(95, Math.max(25, originalMoisture + Math.floor(Math.random() * 7) - 3));
      setSoilMoistureVal(`${randomMoisture}%`);
      
      const originalScore = CROP_DATA[selectedCrop].healthScore;
      const randomScore = Math.min(100, Math.max(40, originalScore + Math.floor(Math.random() * 5) - 2));
      setCropHealthScore(randomScore);

      setSyncing(false);
      toast.success("Crop IoT sensors successfully synchronized!");
      
      // Re-trigger AI Advice generation after sensor sync
      generateAiAdvisory(CROP_DATA[selectedCrop].name, `${randomMoisture}%`, activeWeatherKey);
    }, 1500);
  }

  // Handle local advisory checklist states
  function toggleAdvisory(advId) {
    setAdvisoryList(prev => 
      prev.map(adv => 
        adv.id === advId 
          ? { ...adv, status: adv.status === "completed" ? "pending" : "completed" }
          : adv
      )
    );
    toast.success("Advisory checklist status updated!");
  }

  const crop = CROP_DATA[selectedCrop];
  const weather = WEATHER_ALERTS[activeWeatherKey];
  
  // Health styling variables
  let healthLabel = "Healthy";
  let healthColor = "text-emerald-500 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/40";
  let barColor = "bg-emerald-500";
  if (cropHealthScore < 60) {
    healthLabel = "High Risk";
    healthColor = "text-rose-500 dark:text-rose-400 bg-rose-100 dark:bg-rose-950/40";
    barColor = "bg-rose-500";
  } else if (cropHealthScore < 80) {
    healthLabel = "Moderate Risk";
    healthColor = "text-amber-500 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/40";
    barColor = "bg-amber-500";
  }

  // Summary counts
  const pendingAdvisoriesCount = advisoryList.filter(a => a.status === "pending").length;
  const totalAlertsCount = (weather ? 1 : 0) + (crop?.waterNeeded === "Yes" ? 1 : 0) + pendingAdvisoriesCount;
  const isCritical = weather?.severity === "critical" || cropHealthScore < 60;

  if (!crop) return null;

  return (
    <div className="space-y-6">
      
      {/* 1. Header Control Bar */}
      <div className="bg-white/40 dark:bg-gray-800/40 backdrop-blur-md border border-gray-200/50 dark:border-gray-700/30 rounded-3xl p-5 shadow-lg flex flex-col md:flex-row items-center justify-between gap-4 transition-colors duration-200">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-500/10 dark:bg-emerald-500/20 p-2.5 rounded-2xl text-emerald-600 dark:text-emerald-400">
            <Sprout className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-base font-black text-gray-855 dark:text-gray-100">Kisan Alert Console</h2>
            <p className="text-[10px] text-gray-450 dark:text-gray-400">IoT monitoring, weather advisories & government benefits</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex-1 md:flex-none">
            <select
              value={selectedCrop}
              onChange={(e) => setSelectedCrop(e.target.value)}
              className="w-full md:w-48 bg-white/70 dark:bg-gray-900/80 border border-gray-255 dark:border-gray-850 rounded-2xl px-3 py-2 text-xs font-bold text-gray-800 dark:text-gray-155 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition cursor-pointer"
            >
              <option value="wheat">🌾 Wheat (Kanak)</option>
              <option value="rice">🌾 Paddy Rice (Dhan)</option>
              <option value="tomato">🍅 Tomato (Tamatar)</option>
              <option value="maize">🌽 Maize (Makka)</option>
              <option value="potato">🥔 Potato (Aloo)</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleSyncTelemetry}
            disabled={syncing}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-2xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-emerald-500/10 hover:shadow-emerald-500/25 transition disabled:opacity-50 min-w-[125px]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
            <span>{syncing ? "Syncing..." : "Sync Sensors"}</span>
          </button>
        </div>
      </div>

      {/* 2. Compact Notification Summary */}
      <m.div layout className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-emerald-500/5 to-green-500/5 dark:from-emerald-500/10 dark:to-green-500/5 backdrop-blur-sm border border-emerald-500/25 dark:border-emerald-500/15 rounded-2xl p-4 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-gray-455 dark:text-gray-400 uppercase tracking-wider">Today's Alerts</span>
            <h3 className="text-2xl font-black text-gray-800 dark:text-gray-100">{totalAlertsCount}</h3>
          </div>
          <span className="text-xl">🔔</span>
        </div>

        <div className={`backdrop-blur-sm border rounded-2xl p-4 flex items-center justify-between transition-colors duration-300 ${
          isCritical 
            ? "bg-rose-500/5 dark:bg-rose-955/20 border-rose-500/30 dark:border-rose-500/20" 
            : "bg-gray-50/50 dark:bg-gray-850/20 border-gray-200/50 dark:border-gray-800/40"
        }`}>
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-gray-455 uppercase tracking-wider">Critical Alerts</span>
            <h3 className={`text-2xl font-black ${isCritical ? "text-rose-500 dark:text-rose-400" : "text-gray-800 dark:text-gray-100"}`}>
              {isCritical ? "1 Critical" : "0 Active"}
            </h3>
          </div>
          <span className="text-xl">{isCritical ? "⚠️" : "🛡️"}</span>
        </div>

        <div className="bg-gradient-to-br from-teal-500/5 to-emerald-500/5 dark:from-teal-500/10 dark:to-emerald-500/5 backdrop-blur-sm border border-teal-500/25 dark:border-teal-500/15 rounded-2xl p-4 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-gray-455 uppercase tracking-wider">Upcoming Tasks</span>
            <h3 className="text-2xl font-black text-gray-800 dark:text-gray-100">{pendingAdvisoriesCount} Actionable</h3>
          </div>
          <span className="text-xl">📝</span>
        </div>
      </m.div>

      {/* Main Grid Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <WeatherWarningCard 
            activeWeatherKey={activeWeatherKey} 
            setActiveWeatherKey={setActiveWeatherKey} 
            weather={weather}
            weatherApiData={weatherApiData}
            showSimulator={true}
            location={user?.farmAddress}
          />
          <SmartWaterAlertCard 
            crop={crop} 
            soilMoistureVal={soilMoistureVal} 
          />
          <CropAdvisoryCard 
            crop={crop} 
            advisoryList={advisoryList} 
            toggleAdvisory={toggleAdvisory} 
          />
        </div>

        <div className="space-y-6">
          <CropHealthCard 
            cropHealthScore={cropHealthScore} 
            soilMoistureVal={soilMoistureVal} 
            healthLabel={healthLabel} 
            healthColor={healthColor} 
            barColor={barColor} 
          />
          <GovtSchemesCard crop={crop} />
          <AlertTimelineCard crop={crop} />
        </div>
      </div>

    </div>
  );
}

export default KisanAlerts;
