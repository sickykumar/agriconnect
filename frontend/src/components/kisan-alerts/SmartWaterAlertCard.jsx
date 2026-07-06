// src/components/kisan-alerts/SmartWaterAlertCard.jsx
import { m } from "framer-motion";
import { Droplets, Calendar, Info } from "lucide-react";
import toast from "react-hot-toast";

function SmartWaterAlertCard({ crop, soilMoistureVal }) {
  return (
    <m.div 
      layout
      className="bg-white/40 dark:bg-gray-800/40 backdrop-blur-md border border-gray-200/50 dark:border-gray-700/30 rounded-3xl p-5 shadow-lg space-y-4"
    >
      <div className="flex justify-between items-center">
        <h4 className="font-extrabold text-sm text-gray-855 dark:text-gray-150 flex items-center gap-1.5">
          <Droplets className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          Smart Water Alert
        </h4>
        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase ${
          crop.waterNeeded === "Yes" 
            ? "bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400 animate-pulse" 
            : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400"
        }`}>
          {crop.waterNeeded === "Yes" ? "Water Needed" : "No Water Needed"}
        </span>
      </div>

      {/* Smart Water Summary Details */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-gray-50/50 dark:bg-gray-900/30 border border-gray-150/40 dark:border-gray-850/30 p-3 rounded-2xl">
          <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block">Soil Moisture</span>
          <span className="text-sm font-black text-gray-800 dark:text-gray-100">{soilMoistureVal}</span>
        </div>
        
        <div className="bg-gray-50/50 dark:bg-gray-900/30 border border-gray-150/40 dark:border-gray-850/30 p-3 rounded-2xl">
          <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block">Evap. Risk</span>
          <span className="text-sm font-black text-gray-800 dark:text-gray-100">{crop.evaporationRisk}</span>
        </div>

        <div className="bg-gray-50/50 dark:bg-gray-900/30 border border-gray-150/40 dark:border-gray-850/30 p-3 rounded-2xl col-span-2">
          <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block">Next Watering Run</span>
          <span className="text-[11px] font-extrabold text-emerald-650 dark:text-emerald-400 flex items-center gap-1 mt-0.5">
            <Calendar className="w-3.5 h-3.5 shrink-0 animate-pulse" />
            {crop.nextIrrigation}
          </span>
        </div>
      </div>

      {/* Weather Impact Text */}
      <div className="bg-emerald-500/5 dark:bg-emerald-950/10 border border-emerald-500/10 rounded-2xl p-3.5 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
        <div className="text-[11px] leading-relaxed text-gray-650 dark:text-gray-350">
          <span className="font-bold text-gray-850 dark:text-gray-200">Weather Impact: </span>
          {crop.weatherImpact}
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-1.5">
        <button
          type="button"
          onClick={() => {
            toast.success(`Irrigation scheduled successfully for ${crop.name}!`);
          }}
          className="bg-blue-600 hover:bg-blue-750 text-white font-bold px-3.5 py-1.5 rounded-xl text-[10px] shadow-sm shadow-blue-500/10 hover:shadow-blue-500/25 transition cursor-pointer"
        >
          Schedule Irrigation
        </button>
      </div>
    </m.div>
  );
}

export default SmartWaterAlertCard;
