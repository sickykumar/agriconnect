// src/components/kisan-alerts/mockData.js

export const CROP_DATA = {
  wheat: {
    name: "Wheat (Kanak)",
    healthStatus: "Healthy",
    healthScore: 94,
    soilMoisture: "38%",
    evaporationRisk: "Moderate",
    waterNeeded: "Yes",
    nextIrrigation: "In 2 Days (July 8, 2026)",
    weatherImpact: "Clear skies with moderate temperature. Suitable for standard irrigation cycles.",
    advisories: [
      { id: "w-adv-1", text: "Irrigation Recommended: Apply light irrigation in the evening to maintain root zone moisture.", status: "pending" },
      { id: "w-adv-2", text: "Apply Fertilizer: Nitrogen top-dressing (Urea) suggested at this tillering stage.", status: "pending" },
      { id: "w-adv-3", text: "Weed Control Suggested: Hand weed or apply selective herbicide to prevent crop competition.", status: "completed" }
    ],
    schemes: [
      {
        name: "PM-KISAN Samman Nidhi",
        desc: "Get ₹6,000 yearly in 3 installments for farming assistance.",
        subsidy: "100% Central Scheme",
        linkText: "Check Installment Status"
      },
      {
        name: "Subsidized High-Yielding Wheat Seeds",
        desc: "50% direct subsidy on certified high-yield seed varieties at state agriculture outlets.",
        subsidy: "₹1,500 per Quintal Subsidy",
        linkText: "Apply at Local Block"
      },
      {
        name: "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
        desc: "Protect Wheat crops against natural risks with just a 1.5% premium rate.",
        subsidy: "Low-premium Crop Insurance",
        linkText: "Enroll for Rabi Season"
      }
    ],
    timeline: [
      { category: "water", title: "Irrigation Recommended", desc: "Next watering cycle scheduled for July 8.", date: "Today, 08:30 AM", urgent: false },
      { category: "advisory", title: "Urea Dressing Alert", desc: "Tillering stage reached; apply secondary dose.", date: "Yesterday", urgent: false },
      { category: "weather", title: "High Wind Alert Active", desc: "Wind advisory issued for evening hours.", date: "July 4, 2026", urgent: true }
    ]
  },
  rice: {
    name: "Paddy Rice (Dhan)",
    healthStatus: "Moderate Risk",
    healthScore: 78,
    soilMoisture: "82%",
    evaporationRisk: "Low",
    waterNeeded: "No",
    nextIrrigation: "In 6 Days (July 12, 2026)",
    weatherImpact: "Overcast skies and high humidity. Natural rainfall is sufficient; restrict mechanical pumping.",
    advisories: [
      { id: "r-adv-1", text: "Water Depth Check: Keep standing water at 2-5 cm depth. No irrigation needed.", status: "completed" },
      { id: "r-adv-2", text: "Pest Monitoring: Check for Stem Borer moths. Spray Neem oil preventative if spotted.", status: "pending" },
      { id: "r-adv-3", text: "Apply Fertilizer: Potash top-dressing recommended before panicle initiation.", status: "pending" }
    ],
    schemes: [
      {
        name: "Subsidized Solar Agriculture Pumps",
        desc: "PM-KUSUM scheme offers up to 90% subsidy for setting up solar irrigation water pumps.",
        subsidy: "Up to 90% Pump Subsidy",
        linkText: "Apply KUSUM Portal"
      },
      {
        name: "Kisan Credit Card (KCC) Paddy Loans",
        desc: "Short term credit at 4% interest rate per annum upon timely repayment of loans.",
        subsidy: "Low Interest Credits",
        linkText: "Apply via Bank"
      },
      {
        name: "Har Khet Ko Pani (PMKSY)",
        desc: "Financial assistance for creating water channels and farm ponds for paddy cultivation.",
        subsidy: "Micro-irrigation Grant",
        linkText: "Register Interest"
      }
    ],
    timeline: [
      { category: "disease", title: "Stem Borer Alert", desc: "Preventative neem oil spraying advised due to high humidity.", date: "Today, 09:15 AM", urgent: true },
      { category: "water", title: "Watering Suspended", desc: "Sufficient monsoon rainfall covers water requirement.", date: "Yesterday", urgent: false },
      { category: "advisory", title: "Potash Dressing", desc: "Prepare fertilizer dose for early panicle stage.", date: "July 3, 2026", urgent: false }
    ]
  },
  tomato: {
    name: "Tomato (Tamatar)",
    healthStatus: "High Risk",
    healthScore: 56,
    soilMoisture: "42%",
    evaporationRisk: "High",
    waterNeeded: "Yes",
    nextIrrigation: "Tomorrow (July 7, 2026)",
    weatherImpact: "High solar radiation with fast soil drying. Irrigation crucial to prevent blossom end rot.",
    advisories: [
      { id: "t-adv-1", text: "Drip Irrigation Recommended: Run drip lines for 45 minutes tomorrow morning.", status: "pending" },
      { id: "t-adv-2", text: "Fungicide Spray: Apply copper-based fungicide to prevent Early Blight after recent moisture.", status: "pending" },
      { id: "t-adv-3", text: "Staking Support: Secure vines to trellis wires to avoid soil and decay contact.", status: "pending" }
    ],
    schemes: [
      {
        name: "MIDH Drip Irrigation Subsidies",
        desc: "Horticulture mission provides 80% to 90% subsidy on installation of localized drip grids.",
        subsidy: "85% Average Subsidy",
        linkText: "Submit Drip Quote"
      },
      {
        name: "Cold Storage & Supply Chain Subsidy",
        desc: "Get 35% to 50% capital subsidy for erecting solar storage chambers for perishable tomato harvests.",
        subsidy: "Cold Room Grant",
        linkText: "Read Guidelines"
      },
      {
        name: "National Horticulture Board (NHB) Scheme",
        desc: "Subsidy for commercial greenhouse farming of high quality tomatoes up to ₹50 Lakhs limit.",
        subsidy: "Commercial Polyhouse Subsidy",
        linkText: "Download Application"
      }
    ],
    timeline: [
      { category: "disease", title: "Early Blight Infection Warning", desc: "Leaf lesions detected in nearby sector. Apply copper fungicide.", date: "Today, 07:00 AM", urgent: true },
      { category: "water", title: "Urgent Drip Run Needed", desc: "Soil moisture dropping below threshold (42%).", date: "Today, 06:00 AM", urgent: true },
      { category: "advisory", title: "Staking check", desc: "Tie sagging tomato vines before fruit ripening.", date: "July 2, 2026", urgent: false }
    ]
  },
  maize: {
    name: "Maize (Makka)",
    healthStatus: "Healthy",
    healthScore: 91,
    soilMoisture: "60%",
    evaporationRisk: "Moderate",
    waterNeeded: "No",
    nextIrrigation: "In 4 Days (July 10, 2026)",
    weatherImpact: "Ideal soil moisture balance. Sunny weather promotes healthy vegetative development.",
    advisories: [
      { id: "m-adv-1", text: "Postpone Irrigation: Soil moisture is optimal. Delay watering to encourage root depth.", status: "completed" },
      { id: "m-adv-2", text: "Pest Inspection: Check central whorls for early-stage Fall Armyworm larvae.", status: "pending" },
      { id: "m-adv-3", text: "Earthing Up Operation: Perform earthing up to reinforce root base and clear weeds.", status: "pending" }
    ],
    schemes: [
      {
        name: "National Food Security Mission (NFSM-Maize)",
        desc: "Provides free hybrid seed mini-kits and technological tool demonstrations for crop improvement.",
        subsidy: "Free Hybrid Seed Kits",
        linkText: "Request Mini-Kit"
      },
      {
        name: "Subsidized Farm Power Machinery",
        desc: "50% financial assistance for purchasing Maize shellers, sowing drills, and crop cutters.",
        subsidy: "50% Tool Purchase Subsidy",
        linkText: "Check Eligible Tools"
      },
      {
        name: "PM-AASHA Price Procurement",
        desc: "Ensures crop buying at Minimum Support Price (MSP) through verified government Mandi yards.",
        subsidy: "MSP Guarantee Buyback",
        linkText: "Register on Mandi Portal"
      }
    ],
    timeline: [
      { category: "water", title: "Irrigation Postponed", desc: "Soil moisture levels are healthy at 60%.", date: "Today, 08:00 AM", urgent: false },
      { category: "advisory", title: "Armyworm Warning", desc: "Pest alert active in neighboring block. Inspect daily.", date: "Yesterday", urgent: false },
      { category: "advisory", title: "Earthing up prep", desc: "Ready fertilizer for root stabilization stage.", date: "July 1, 2026", urgent: false }
    ]
  },
  potato: {
    name: "Potato (Aloo)",
    healthStatus: "Healthy",
    healthScore: 88,
    soilMoisture: "45%",
    evaporationRisk: "Low",
    waterNeeded: "Yes",
    nextIrrigation: "In 3 Days (July 9, 2026)",
    weatherImpact: "Cool weather helps tuber development. Avoid waterlogging to prevent seed rot.",
    advisories: [
      { id: "p-adv-1", text: "Sprinkler Irrigation: Apply light sprinkler irrigation to avoid compacting potato ridges.", status: "pending" },
      { id: "p-adv-2", text: "Second Earthing Up: Mound soil around potato plants to protect growing tubers from light.", status: "pending" },
      { id: "p-adv-3", text: "Late Blight Vigilance: Inspect lower leaves for fuzzy mold spots. Spray protectant.", status: "completed" }
    ],
    schemes: [
      {
        name: "Agriculture Infrastructure Fund (AIF)",
        desc: "Interest subvention of 3% for bank loans to set up cold storages, packing units, and graders.",
        subsidy: "3% Interest Discount Loan",
        linkText: "AIF Loan Application"
      },
      {
        name: "RKVY Potato Seed Subsidy",
        desc: "State agricultural blocks distribute verified seed potatoes with 40% reimbursement.",
        subsidy: "40% Seed Reimbursement",
        linkText: "Book Seed Potatoes"
      },
      {
        name: "Organic Farming Support (PKVY)",
        desc: "Direct support of ₹50,000/hectare for vermicompost setups and organic conversion audits.",
        subsidy: "Vermicompost Incentive",
        linkText: "Join Organic Cluster"
      }
    ],
    timeline: [
      { category: "advisory", title: "Second Earthing Up Scheduled", desc: "Hilling operation needed within next 3 days.", date: "Today, 08:45 AM", urgent: false },
      { category: "water", title: "Irrigation Date Scheduled", desc: "Sprinkler irrigation set for July 9 morning.", date: "Yesterday", urgent: false },
      { category: "disease", title: "Late Blight Preventative", desc: "Regular leaf scouting recommended; preventative spray completed.", date: "July 2, 2026", urgent: false }
    ]
  }
};

export const WEATHER_ALERTS = {
  none: null,
  heavy_rain: {
    type: "heavy_rain",
    title: "Heavy Rain Warning",
    desc: "Severe downpour expected in the next 12 hours (estimated 75mm). Drainage channels must be cleared to prevent root waterlogging.",
    severity: "high",
    color: "from-blue-600 to-indigo-500",
    glow: "shadow-blue-500/20"
  },
  heat_wave: {
    type: "heat_wave",
    title: "Heat Wave Alert",
    desc: "Extreme heat warning active (43°C+). High evapotranspiration. Increase soil watering frequencies and apply straw mulch.",
    severity: "critical",
    color: "from-orange-600 to-amber-500",
    glow: "shadow-orange-500/20"
  },
  frost: {
    type: "frost",
    title: "Frost Risk Warning",
    desc: "Sudden drop in evening temperature below 3°C expected. High hazard to potatoes and tomatoes. Apply light overnight misting.",
    severity: "critical",
    color: "from-sky-600 to-cyan-500",
    glow: "shadow-sky-500/20"
  },
  strong_wind: {
    type: "strong_wind",
    title: "High Wind Hazard",
    desc: "Gale force winds expected (up to 45 km/h) due to local depression. Reinforce stake supports and delay pesticide sprays.",
    severity: "moderate",
    color: "from-emerald-600 to-teal-500",
    glow: "shadow-emerald-500/20"
  }
};
