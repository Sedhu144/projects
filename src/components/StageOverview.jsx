import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LineChart, Line, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import { 
  Droplets, Thermometer, Activity, Zap, ShieldAlert, 
  AlertCircle, X, HelpCircle
} from 'lucide-react';
import { useHmi } from '../context/HmiContext';

// Dictionary for Industrial Metric Explanations
const metricExplanations = {
    flow: {
        title: "Water Speed",
        desc: "Measures how fast water is moving through the plant.",
        importance: "Critical for meeting city demand.",
        powerInsight: "Higher speed = higher electricity cost.",
        graphRecommendation: "Water Speed vs Pump Energy.",
        unit: "L/min"
    },
    level: {
        title: "Tank Fill",
        desc: "Shows how much water is currently in storage.",
        importance: "Ensures we don't run out of water to treat.",
        powerInsight: "Fuller tanks save energy on pumping.",
        graphRecommendation: "Fill Level vs Time.",
        unit: "%"
    },
    ph: {
        title: "Water Balance (pH)",
        desc: "Measures if water is acidic or basic. 7.0 is perfect.",
        importance: "Protects pipes from rusting.",
        powerInsight: "Requires energy for chemical mixers.",
        graphRecommendation: "pH Balance Trend.",
        unit: ""
    },
    pressure: {
        title: "Push Force",
        desc: "The force used to push water through filters.",
        importance: "High force means filters are getting dirty.",
        powerInsight: "Most expensive energy cost in the plant.",
        graphRecommendation: "Pressure Drop across filters.",
        unit: "bar"
    },
    chlorine: {
        title: "Purifier Level",
        desc: "The amount of disinfectant used to kill germs.",
        importance: "Ensures water is safe to drink at home.",
        powerInsight: "UV lamps use electricity to help chlorine.",
        graphRecommendation: "Bacteria Kill Rate.",
        unit: "mg/L"
    },
    alumLevel: {
        title: "Coagulant Reserve",
        desc: "Chemical used to make dirt particles stick together so they can be removed.",
        importance: "Without this, water remains cloudy.",
        powerInsight: "Chemical pumps use precise low-power pulses.",
        graphRecommendation: "Chemical Usage vs Turbidity.",
        unit: "%"
    },
    polymerLevel: {
        title: "Settling Agent",
        desc: "Chemical that helps dirt 'clumps' sink to the bottom of the tank.",
        importance: "Speeds up the cleaning process significantly.",
        powerInsight: "Mixed using variable frequency drives.",
        graphRecommendation: "Settling Speed.",
        unit: "%"
    },
    mixerSpeed: {
        title: "Mixing Intensity",
        desc: "How fast we are stirring chemicals into the raw water.",
        importance: "Ensures chemicals are evenly spread.",
        powerInsight: "Large motors; higher speed increases energy cost.",
        graphRecommendation: "Stirring Power vs pH.",
        unit: "RPM"
    },
    turbidityIn: {
        title: "Raw Cloudiness",
        desc: "The amount of dirt in the water before we start cleaning it.",
        importance: "Determines how much chemical we need to add.",
        powerInsight: "Sensors use laser-optic technology.",
        graphRecommendation: "Incoming vs Outgoing Clarity.",
        unit: "NTU"
    },
    pumpEfficiency: {
        title: "Pump Health",
        desc: "Measures how well the pump is working.",
        importance: "Low health means the pump might break soon.",
        powerInsight: "Wasted energy is converted to heat instead of water flow.",
        graphRecommendation: "Vibration Analysis.",
        unit: "%"
    },
    coagulantFlow: {
        title: "Chemical Feed Rate",
        desc: "The speed at which we are injecting cleaning chemicals.",
        importance: "Too much is wasteful; too little leaves water dirty.",
        powerInsight: "Precision dosing pumps are high-efficiency.",
        graphRecommendation: "Dosing Accuracy.",
        unit: "mL/min"
    },
    headLoss: {
        title: "Filter Resistance",
        desc: "Measures how much dirt is trapped inside the sand filters.",
        importance: "Tells us when the filter is too full and needs washing.",
        powerInsight: "Pumps must work harder to overcome resistance.",
        graphRecommendation: "Pressure Differential.",
        unit: "m"
    },
    filterRunTime: {
        title: "Filter Age",
        desc: "How long the filter has been working since its last cleaning.",
        importance: "Helps schedule maintenance before failures happen.",
        powerInsight: "Older filters are less energy efficient.",
        graphRecommendation: "Run Time vs Quality.",
        unit: "Hrs"
    },
    activeFilters: {
        title: "System Load",
        desc: "The number of filter units currently processing water.",
        importance: "Tells us the total capacity of the plant.",
        powerInsight: "Spreading flow across more filters saves energy.",
        graphRecommendation: "Load Distribution.",
        unit: "Units"
    },
    uvIntensity: {
        title: "UV Light Strength",
        desc: "The power of ultraviolet lamps used to kill bacteria.",
        importance: "Second layer of safety alongside chlorine.",
        powerInsight: "UV lamps are high-intensity energy consumers.",
        graphRecommendation: "Pathogen Kill Rate.",
        unit: "%"
    },
    contactTime: {
        title: "Safety Duration",
        desc: "How long water stays in the tank to ensure all germs are killed.",
        importance: "Critical for biological safety.",
        powerInsight: "Impacted by the overall flow speed.",
        graphRecommendation: "Flow vs Safety Time.",
        unit: "Mins"
    },
    gasPressure: {
        title: "Gas Supply",
        desc: "The pressure remaining in the disinfection gas tanks.",
        importance: "If this hits zero, the plant must shut down for safety.",
        powerInsight: "Requires pressurized storage monitoring.",
        graphRecommendation: "Supply Depletion Rate.",
        unit: "bar"
    },
    reservoirLevel: {
        title: "City Storage",
        desc: "The amount of clean water stored and ready for the town to use.",
        importance: "Our 'emergency' buffer for high demand.",
        powerInsight: "Gravitational pressure reduces pumping needs.",
        graphRecommendation: "Fill Level Trends.",
        unit: "%"
    },
    dailyTotal: {
        title: "Total Production",
        desc: "The total amount of clean water produced so far today.",
        importance: "Our daily performance benchmark.",
        powerInsight: "Calculated as Total Liters / Total kW.",
        graphRecommendation: "Daily Production vs Target.",
        unit: "ML"
    },
    demand: {
        title: "Town Usage",
        desc: "How much water the town is currently pulling from our pipes.",
        importance: "We must match this demand to prevent pipe bursts.",
        powerInsight: "High demand requires starting extra pumps.",
        graphRecommendation: "Hourly Demand Curve.",
        unit: "L/min"
    },
    pumpHz: {
        title: "Motor Speed (Hz)",
        desc: "The frequency at which the main distribution motors are spinning.",
        importance: "The primary control for plant output.",
        powerInsight: "The biggest energy variable in the entire plant.",
        graphRecommendation: "Speed vs Pressure.",
        unit: "Hz"
    }
};

const MetricExplainer = ({ metricKey, value, onClose }) => {
    const info = metricExplanations[metricKey] || {
        title: metricKey.toUpperCase(),
        desc: "Plant process variable.",
        importance: "Keeps things running smoothly.",
        powerInsight: "Impacts energy usage.",
        graphRecommendation: "Trend analysis.",
        unit: ""
    };

    const exampleData = useMemo(() => [...Array(10)].map((_, i) => ({
        name: i,
        val: value * (0.9 + ((i * 7) % 10) * 0.02),
        pwr: 50 + ((i * 13) % 10) * 5
    })), [value]);

    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }} // Faster animation
            className="absolute z-[60] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] bg-slate-900 border-2 border-blue-500/50 rounded-3xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
        >
            <div className="p-5 border-b border-slate-800 bg-blue-600/10 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <HelpCircle size={18} className="text-blue-400" />
                    <h3 className="text-base font-bold text-white">{info.title}</h3>
                </div>
                <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
                    <X size={18} />
                </button>
            </div>

            <div className="p-6 space-y-5">
                <p className="text-xs text-slate-300 leading-relaxed">{info.desc}</p>
                
                <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                        <span className="text-[9px] font-bold text-slate-500 uppercase block mb-2">Trend</span>
                        <div className="h-16 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={exampleData}>
                                    <Line type="monotone" dataKey="val" stroke="#3b82f6" strokeWidth={2} dot={false} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                        <span className="text-[9px] font-bold text-slate-500 uppercase block mb-2">Power Use</span>
                        <div className="h-16 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={exampleData}>
                                    <Area type="monotone" dataKey="pwr" stroke="#eab308" fill="#eab308" fillOpacity={0.1} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/10 text-[10px] text-blue-400 font-medium">
                    Recommendation: {info.graphRecommendation}
                </div>
            </div>
        </motion.div>
    );
};

const StageCard = ({ name, data, icon: Icon, onClick }) => {
  const isFault = data.status === 'Fault';
  const { activeAlarms, theme } = useHmi();
  const isHighContrast = theme === 'high-contrast';
  const stageAlarms = activeAlarms.filter(a => a.stage === name);
  const hasCritical = stageAlarms.some(a => a.severity === 'CRITICAL');
  
  const displayMetrics = data?.metrics ? Object.entries(data.metrics).slice(0, 2) : [];

  return (
    <motion.div
      layoutId={`card-${name}`}
      onClick={onClick}
      transition={{ duration: 0.3 }} // Faster animation
      className={`relative p-5 rounded-2xl border ${hasCritical ? 'border-red-500 bg-red-950/20' : isHighContrast ? 'border-white bg-black' : 'border-slate-800 bg-slate-900/50'} transition-all cursor-pointer hover:border-slate-600 group`}
    >
      <div className="flex justify-between items-start mb-4">
        <div className="p-2.5 rounded-xl bg-slate-800/50 group-hover:bg-slate-800 transition-colors">
          <Icon className={`w-5 h-5 ${hasCritical ? 'text-red-400' : 'text-blue-400'}`} />
        </div>
        <div className="flex items-center gap-2">
           <div className="px-2 py-0.5 rounded-full bg-slate-900/80 border border-slate-700">
            <div className={`w-1.5 h-1.5 rounded-full inline-block mr-1.5 ${isFault ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`} />
            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-300">{data.status}</span>
           </div>
        </div>
      </div>

      <h3 className="text-base font-bold text-slate-100 mb-3">{name}</h3>

      <div className="space-y-2">
        {displayMetrics.map(([key, value]) => (
          <div key={key} className="flex justify-between items-center text-xs">
            <span className="text-slate-500 font-medium">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
            <span className="font-mono font-bold text-slate-200">{typeof value === 'number' ? value.toFixed(1) : value}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

const ExpandedView = ({ name, data, icon: Icon, onClose }) => {
    const { activeAlarms } = useHmi();
    const stageAlarms = activeAlarms.filter(a => a.stage === name);
    const [selectedMetric, setSelectedMetric] = useState(null);
    const livePerformanceData = useMemo(
        () => [...Array(20)].map((_, i) => ({ name: i, val: 30 + ((i * 17) % 40) })),
        []
    );
    
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }} // Faster
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-950/90 backdrop-blur-md"
            onClick={onClose}
        >
            <AnimatePresence>
                {selectedMetric && <MetricExplainer metricKey={selectedMetric.key} value={selectedMetric.value} onClose={() => setSelectedMetric(null)} />}
            </AnimatePresence>

            <motion.div
                layoutId={`card-${name}`}
                transition={{ duration: 0.3 }} // Faster
                className="w-full max-w-5xl bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[80vh]"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header Section */}
                <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950/30">
                    <div className="flex items-center gap-4">
                        <div className="p-3 rounded-2xl bg-blue-600/10 text-blue-400">
                            <Icon size={32} />
                        </div>
                        <div>
                            <div className="flex items-center gap-3">
                                <h2 className="text-2xl font-black text-white">{name}</h2>
                                {data.status === 'Fault' && (
                                    <motion.span 
                                        animate={{ opacity: [1, 0.5, 1] }}
                                        transition={{ repeat: Infinity, duration: 1 }}
                                        className="px-2 py-0.5 rounded bg-red-600 text-white text-[9px] font-black uppercase tracking-widest animate-pulse"
                                    >
                                        Unit Failure
                                    </motion.span>
                                )}
                            </div>
                            <p className="text-xs text-slate-500">System Status: {data.status}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-[10px]">
                            {['Auto', 'Manual'].map(mode => (
                                <button key={mode} className={`px-4 py-1.5 rounded-lg font-bold ${data.mode === mode ? 'bg-blue-600 text-white' : 'text-slate-600'}`}>{mode}</button>
                            ))}
                        </div>
                        <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-800 text-slate-500 transition-colors"><X size={20} /></button>
                    </div>
                </div>

                <div className="flex-1 flex overflow-hidden">
                    {/* Left Rail */}
                    <div className="w-64 p-6 border-r border-slate-800 space-y-6 overflow-y-auto">
                        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 text-center">
                            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Machine Health</h4>
                            <span className="text-3xl font-black text-white">{data.maintenance.health}%</span>
                            <div className="w-full h-1 bg-slate-800 rounded-full mt-3 overflow-hidden">
                                <motion.div animate={{ width: `${data.maintenance.health}%` }} className="h-full bg-emerald-500" />
                            </div>
                        </div>
                        <div className="p-4 rounded-xl bg-blue-600/5 border border-blue-500/10 text-[10px] text-slate-400">
                            <span className="text-blue-400 font-black block mb-1">TIP</span>
                            Click on any box to see a simple explanation.
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="flex-1 p-8 overflow-y-auto bg-slate-950/10 custom-scrollbar">
                        {/* HIGH PRIORITY FAULT BANNER */}
                        {stageAlarms.length > 0 && (
                             <div className="mb-8 space-y-3">
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                                    <h4 className="text-[10px] font-black text-red-500 uppercase tracking-widest">Active System Diagnostics</h4>
                                </div>
                                <div className="grid grid-cols-1 gap-3">
                                    {stageAlarms.map(alarm => (
                                        <motion.div 
                                            key={alarm.id} 
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="p-5 rounded-2xl border border-red-500/30 bg-red-500/10 backdrop-blur-md flex items-center justify-between"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="p-3 rounded-xl bg-red-600 text-white shadow-lg shadow-red-900/50">
                                                    <AlertCircle size={24} />
                                                </div>
                                                <div>
                                                    <p className="text-base font-black text-white uppercase tracking-tight">{alarm.title}</p>
                                                    <p className="text-xs text-red-400 font-bold mt-1 opacity-80">{alarm.message}</p>
                                                </div>
                                            </div>
                                            <div className="bg-red-600/20 px-4 py-2 rounded-xl border border-red-500/20 text-right">
                                                <p className="text-[9px] font-black text-red-400 uppercase">Alarm Severity</p>
                                                <p className="text-sm font-black text-red-500 uppercase">{alarm.severity}</p>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                             </div>
                        )}
                        <div className="grid grid-cols-2 gap-6 mb-8">
                            {data?.metrics && Object.entries(data.metrics).filter(([k]) => k !== 'setpoint' && k !== 'lowLimit').slice(0, 4).map(([key, value]) => (
                                <div 
                                    key={key} 
                                    onClick={() => setSelectedMetric({ key, value })}
                                    className="p-5 rounded-2xl bg-slate-900/30 border border-slate-800 hover:border-blue-500/50 cursor-pointer transition-all"
                                >
                                    <p className="text-[10px] text-slate-500 uppercase font-black mb-1">{key.replace(/([A-Z])/g, ' $1').trim()}</p>
                                    <div className="flex justify-between items-end">
                                        <span className="text-3xl font-mono font-black text-white">{typeof value === 'number' ? value.toFixed(1) : value}</span>
                                        <span className="text-[10px] text-slate-600 font-bold uppercase">{key === 'flow' ? 'L/min' : key === 'level' ? '%' : key === 'ph' ? 'pH' : 'bar'}</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Chart Area */}
                        <div className="p-6 rounded-2xl bg-slate-900/20 border border-slate-800 h-48">
                            <h4 className="text-[10px] font-bold text-slate-500 uppercase mb-4">Live Performance</h4>
                            <div className="h-32 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={livePerformanceData}>
                                        <Area type="monotone" dataKey="val" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* ACTIVE FAULTS LIST REMOVED FROM BOTTOM - MOVED TO TOP */}
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
};

const StageOverview = () => {
  const { stages, config } = useHmi();
  const [expandedStage, setExpandedStage] = useState(null);

  const stageIcons = { Intake: Droplets, Dosing: Thermometer, Filtration: Activity, Disinfection: ShieldAlert, Distribution: Zap };

  return (
    <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {config.selectedStages.map((stageName) => (
                <StageCard
                key={stageName}
                name={stageName}
                data={stages[stageName]}
                icon={stageIcons[stageName] || Activity}
                onClick={() => setExpandedStage(stageName)}
                />
            ))}
        </div>

        <AnimatePresence>
            {expandedStage && (
                <ExpandedView 
                    name={expandedStage}
                    data={stages[expandedStage]}
                    icon={stageIcons[expandedStage] || Activity}
                    onClose={() => setExpandedStage(null)}
                />
            )}
        </AnimatePresence>
    </>
  );
};

export default StageOverview;
