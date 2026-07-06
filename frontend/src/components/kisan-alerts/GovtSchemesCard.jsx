// src/components/kisan-alerts/GovtSchemesCard.jsx
import { m } from "framer-motion";
import { BookOpen, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";

function GovtSchemesCard({ crop }) {
  return (
    <m.div 
      layout
      className="bg-white/40 dark:bg-gray-800/40 backdrop-blur-md border border-gray-200/50 dark:border-gray-700/30 rounded-3xl p-5 shadow-lg space-y-4"
    >
      <div>
        <h4 className="font-extrabold text-sm text-gray-855 dark:text-gray-150 flex items-center gap-1.5">
          <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          Government Schemes
        </h4>
        <p className="text-[9px] text-gray-400">Available benefits & active subsidies</p>
      </div>

      <div className="space-y-3">
        {crop.schemes.map((scheme, idx) => (
          <div 
            key={idx}
            className="bg-gray-50/50 dark:bg-gray-900/40 border border-gray-200/60 dark:border-gray-800/60 p-3 rounded-2xl space-y-1.5 hover:border-emerald-500/30 transition duration-300"
          >
            <div className="flex items-start justify-between gap-1">
              <h5 className="font-bold text-[11px] text-gray-855 dark:text-gray-150 leading-tight">
                {scheme.name}
              </h5>
              <span className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[8px] font-black uppercase px-1.5 py-0.5 rounded-md shrink-0">
                {scheme.subsidy}
              </span>
            </div>
            <p className="text-[10px] text-gray-450 dark:text-gray-400 leading-normal font-medium">
              {scheme.desc}
            </p>
            <a 
              href="#apply" 
              onClick={(e) => {
                e.preventDefault();
                toast.success(`Redirecting to Scheme registration portal for ${scheme.name}...`);
              }}
              className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1 hover:underline pt-0.5"
            >
              <span>{scheme.linkText}</span>
              <ArrowRight className="w-3 h-3" />
            </a>
          </div>
        ))}
      </div>
    </m.div>
  );
}

export default GovtSchemesCard;
