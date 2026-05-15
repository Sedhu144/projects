import { motion, AnimatePresence } from 'framer-motion';
import { Shield, AlertCircle, Droplet, Waves, Bell, Settings2, Power, AlertTriangle, Info, BrainCircuit, Activity } from 'lucide-react';
import { useHmi } from '../context/HmiContext';

const GoldenMetric = ({ label, value, unit, target, icon: Icon, isCritical }) => {
  return (
    <div className={`p-4 rounded-xl border ${isCritical ? 'border-red-500 bg-red-950/20' : 'border-slate-800 bg-slate-900/50'} transition-colors duration-500`}>
      <div className="flex items-center gap-3 mb-3">
        <div className={`p-2 rounded-lg ${isCritical ? 'bg-red-500/20 text-red-400' : 'bg-slate-800 text-slate-400'}`}>
          <Icon className="w-4 h-4" />
        </div>
        <span className="text-sm font-medium text-slate-400">{label}</span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className={`text-2xl font-mono font-bold ${isCritical ? 'text-red-400' : 'text-slate-100'}`}>
          {value.toFixed(2)}
        </span>
        <span className="text-xs text-slate-500 uppercase">{unit}</span>
      </div>
      <div className="mt-2 text-[10px] text-slate-500 uppercase tracking-wider">
        Target: {target}
      </div>
    </div>
  );
};

const Sidebar = () => {
  const { goldenMetrics, activeAlarms, connectionStatus, simulationMode } = useHmi();

  const chlorineIsCritical = goldenMetrics.chlorine < 0.2 || goldenMetrics.chlorine > 0.5;
  const turbidityIsCritical = goldenMetrics.turbidity > 0.3;

  return (
    <div className="w-80 h-full flex flex-col gap-6 p-6 border-r border-slate-800 bg-slate-950/50 backdrop-blur-md">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-900/40">
          <Waves className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-black text-white leading-none tracking-tight">CorePlus</h1>
          <p className="text-[10px] text-blue-500 font-bold uppercase tracking-[0.2em] mt-1.5">v2.4 - Industrial AI</p>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Golden Metrics</h2>
        <GoldenMetric
          label="Residual Chlorine"
          value={goldenMetrics.chlorine}
          unit="mg/L"
          target="0.2 - 0.5"
          icon={Shield}
          isCritical={chlorineIsCritical}
        />
        <GoldenMetric
          label="Turbidity"
          value={goldenMetrics.turbidity}
          unit="NTU"
          target="< 0.3"
          icon={Droplet}
          isCritical={turbidityIsCritical}
        />
      </div>

      {/* System Notification Section */}
      <div className={`p-4 rounded-2xl border transition-all duration-500 ${activeAlarms.length > 0 ? 'bg-blue-600/10 border-blue-500/30' : 'bg-slate-900/30 border-slate-800'}`}>
        <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
                <Bell className={`w-4 h-4 ${activeAlarms.length > 0 ? 'text-blue-400 animate-pulse' : 'text-slate-500'}`} />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">System Notifications</span>
            </div>
            {activeAlarms.length > 0 && (
                <span className="text-[9px] font-black bg-blue-500 text-white px-1.5 py-0.5 rounded-md">NEW</span>
            )}
        </div>
        <div className="space-y-2">
            {activeAlarms.length > 0 ? (
                <div>
                    <p className="text-xs font-black text-white leading-tight uppercase tracking-tight">
                        {activeAlarms[activeAlarms.length - 1].title}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1 line-clamp-2">
                        {activeAlarms[activeAlarms.length - 1].message}
                    </p>
                </div>
            ) : (
                <p className="text-xs text-slate-600 italic">
                    {simulationMode ? "System processing normally. No active incidents." : "Plant offline. Awaiting startup."}
                </p>
            )}
        </div>
      </div>

      <div className="flex-1 flex flex-col gap-4 overflow-hidden mt-2">
        <div className="flex justify-between items-center px-1">
          <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Notification Stack</h2>
          <span className="text-[10px] font-bold bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full">{activeAlarms.length}</span>
        </div>
        
        <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
          <AnimatePresence initial={false}>
            {activeAlarms.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-10"
              >
                <div className="w-12 h-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto mb-3">
                  <Bell className="w-5 h-5 text-slate-700" />
                </div>
                <p className="text-xs text-slate-600 font-medium">Clear stack</p>
              </motion.div>
            ) : (
              activeAlarms.map((alarm) => (
                <motion.div
                  key={alarm.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`p-3 rounded-xl border text-sm relative group ${
                    alarm.severity === 'CRITICAL' ? 'border-red-500/50 bg-red-950/10' :
                    alarm.severity === 'WARNING' ? 'border-yellow-500/50 bg-yellow-950/10' :
                    'border-slate-800 bg-slate-900/30'
                  }`}
                >
                  <div className="flex gap-3">
                    <div className="mt-0.5">
                      {alarm.severity === 'CRITICAL' && <AlertCircle className="w-4 h-4 text-red-500" />}
                      {alarm.severity === 'WARNING' && <AlertTriangle className="w-4 h-4 text-yellow-500" />}
                      {alarm.severity === 'INFO' && <Info className="w-4 h-4 text-blue-500" />}
                    </div>
                    <div className="flex-1">
                      <p className={`text-xs font-black ${
                        alarm.severity === 'CRITICAL' ? 'text-red-400' :
                        alarm.severity === 'WARNING' ? 'text-yellow-400' :
                        'text-slate-300'
                      }`}>{alarm.title}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed font-medium">{alarm.message}</p>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-auto pt-6 border-t border-slate-800 flex items-center justify-between">
        <button className="p-2 rounded-lg hover:bg-slate-800 text-slate-500 transition-colors">
          <Settings2 className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-3 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800">
          <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
          <span className="text-[10px] font-bold text-slate-300 uppercase tracking-tighter">
            {connectionStatus === 'online' ? 'Backend Live' : 'Local Demo'}
          </span>
        </div>
        <button className="p-2 rounded-lg hover:bg-red-900/30 text-slate-500 hover:text-red-400 transition-all">
          <Power className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
