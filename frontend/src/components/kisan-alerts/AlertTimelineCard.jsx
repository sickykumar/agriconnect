// src/components/kisan-alerts/AlertTimelineCard.jsx
import { m } from "framer-motion";

function AlertTimelineCard({ crop }) {
  return (
    <m.div 
      layout
      className="bg-white/40 dark:bg-gray-800/40 backdrop-blur-md border border-gray-200/50 dark:border-gray-700/30 rounded-3xl p-5 shadow-lg space-y-4"
    >
      <div>
        <h4 className="font-extrabold text-sm text-gray-855 dark:text-gray-150">Alert Timeline</h4>
        <p className="text-[9px] text-gray-400">Chronological list of crop updates</p>
      </div>

      <div className="relative pl-3 border-l border-gray-200 dark:border-gray-850 space-y-4">
        {crop.timeline.map((item, idx) => (
          <div key={idx} className="relative space-y-0.5">
            {/* Timeline dot */}
            <span className={`absolute -left-[17px] top-1.5 w-2 h-2 rounded-full ${
              item.urgent ? "bg-rose-500 ring-4 ring-rose-500/20" : "bg-emerald-500"
            }`} />
            
            <div className="flex justify-between items-start">
              <span className={`text-[8px] font-black uppercase px-1.5 rounded-full ${
                item.category === "weather" 
                  ? "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400" 
                  : item.category === "water"
                  ? "bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400"
                  : item.category === "disease"
                  ? "bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400"
                  : "bg-gray-100 text-gray-800 dark:bg-gray-850/40 dark:text-gray-450"
              }`}>
                {item.category}
              </span>
              <span className="text-[8px] text-gray-400">{item.date}</span>
            </div>

            <h5 className="font-bold text-[11px] text-gray-855 dark:text-gray-150">
              {item.title}
            </h5>
            <p className="text-[10px] text-gray-450 dark:text-gray-400 leading-normal font-medium">
              {item.desc}
            </p>
          </div>
        ))}
      </div>
    </m.div>
  );
}

export default AlertTimelineCard;
