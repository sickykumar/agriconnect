// src/components/kisan-alerts/CropHealthCard.jsx
import { m } from "framer-motion";

function CropHealthCard({ cropHealthScore, soilMoistureVal, healthLabel, healthColor, barColor }) {
  return (
    <m.div 
      layout
      className="bg-white/40 dark:bg-gray-800/40 backdrop-blur-md border border-gray-200/50 dark:border-gray-700/30 rounded-3xl p-5 shadow-lg space-y-4"
    >
      <div>
        <h4 className="font-extrabold text-sm text-gray-855 dark:text-gray-150">Crop Health Status</h4>
        <p className="text-[9px] text-gray-400">Overall vegetation and risk analysis</p>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-gray-755 dark:text-gray-250">Health Index</span>
          <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase ${healthColor}`}>
            {healthLabel} ({cropHealthScore}%)
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 dark:bg-gray-800 rounded-full h-3 overflow-hidden border border-gray-150 dark:border-gray-850 shadow-inner">
          <m.div 
            initial={{ width: 0 }}
            animate={{ width: `${cropHealthScore}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className={`h-full rounded-full ${barColor} shadow-md`}
          />
        </div>

        {/* IoT Sensors Telemetry */}
        <div className="bg-gray-50/50 dark:bg-gray-900/30 border border-gray-150/40 dark:border-gray-800/40 rounded-2xl p-3 text-[10px] space-y-1.5 text-gray-600 dark:text-gray-300">
          <div className="flex justify-between">
            <span>Soil Moisture Level</span>
            <span className="font-bold text-gray-850 dark:text-gray-150">{soilMoistureVal}</span>
          </div>
          <div className="flex justify-between">
            <span>NDVI (Leaf Biomass)</span>
            <span className="font-bold text-gray-850 dark:text-gray-150">
              {(cropHealthScore / 100).toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Nitrogen Level</span>
            <span className="font-bold text-gray-850 dark:text-gray-150">
              {cropHealthScore > 90 ? "Optimal" : cropHealthScore > 70 ? "Mild Deficiency" : "Needs Dressing"}
            </span>
          </div>
        </div>
      </div>
    </m.div>
  );
}

export default CropHealthCard;
