// src/components/kisan-alerts/CropAdvisoryCard.jsx
import { m } from "framer-motion";
import { Sparkles } from "lucide-react";

function CropAdvisoryCard({ crop, advisoryList, toggleAdvisory }) {
  return (
    <m.div 
      layout
      className="bg-white/40 dark:bg-gray-800/40 backdrop-blur-md border border-gray-200/50 dark:border-gray-700/30 rounded-3xl p-5 shadow-lg space-y-4"
    >
      <div className="flex justify-between items-center">
        <div>
          <h4 className="font-extrabold text-sm text-gray-855 dark:text-gray-150 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            Daily AI Crop Advisory
          </h4>
          <p className="text-[9px] text-gray-400">Personalized recommendations for {crop.name}</p>
        </div>
        <span className="text-[9px] bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-full font-black uppercase">
          AI Engine v2.4
        </span>
      </div>

      {/* Short Actionable Advice List */}
      <div className="space-y-2">
        {advisoryList.map((adv) => (
          <div 
            key={adv.id}
            onClick={() => toggleAdvisory(adv.id)}
            className={`border rounded-2xl p-3 flex items-start gap-3 cursor-pointer transition select-none ${
              adv.status === "completed" 
                ? "bg-gray-50/50 dark:bg-gray-900/20 border-gray-200/40 dark:border-gray-850/40 opacity-60" 
                : "bg-white/60 dark:bg-gray-900/40 border-gray-200/80 dark:border-gray-850/80 shadow-xs hover:border-emerald-500/40"
            }`}
          >
            <button
              type="button"
              className={`mt-0.5 shrink-0 w-4 h-4 rounded-full flex items-center justify-center border ${
                adv.status === "completed" 
                  ? "bg-emerald-600 border-emerald-600 text-white" 
                  : "border-gray-450 dark:border-gray-700"
              }`}
            >
              {adv.status === "completed" && <span className="text-[9px]">✓</span>}
            </button>
            <span className={`text-[11px] leading-relaxed text-gray-750 dark:text-gray-250 ${
              adv.status === "completed" ? "line-through text-gray-400 dark:text-gray-550 font-normal" : "font-semibold"
            }`}>
              {adv.text}
            </span>
          </div>
        ))}
      </div>
    </m.div>
  );
}

export default CropAdvisoryCard;
