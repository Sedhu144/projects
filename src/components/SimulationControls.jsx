import { motion } from 'framer-motion';
import { Play, Square, AlertCircle, AlertTriangle, Info, Wind, Power } from 'lucide-react';
import { useHmi } from '../context/HmiContext';

const SimulationControls = () => {
  const { simulationMode, setSimulationMode, triggerAlarm } = useHmi();

  const scenarios = [
    {
      id: 'low_chlorine',
      title: 'Low Chlorine Level',
      message: 'Residual Chlorine dropped to 0.15 mg/L. Water safety compromised.',
      severity: 'CRITICAL',
      actionText: 'Shut Down Plant',
      actionIcon: 'power',
      stage: 'Disinfection',
      icon: AlertCircle,
      color: 'text-red-500'
    },
    {
      id: 'gas_leak',
      title: 'Chlorine Gas Leak',
      message: 'Gas sensor detected leakage in Disinfection unit. Immediate evacuation required.',
      severity: 'CRITICAL',
      actionText: 'Evacuate & Alert Emergency',
      actionIcon: 'evac',
      stage: 'Disinfection',
      icon: Wind,
      color: 'text-red-500'
    },
    {
      id: 'pump_fault',
      title: 'Intake Pump Fault',
      message: 'Primary intake pump failed due to motor overheating.',
      severity: 'CRITICAL',
      actionText: 'Switch to Secondary Pump',
      actionIcon: 'switch',
      stage: 'Intake',
      icon: Power,
      color: 'text-red-500'
    },
    {
      id: 'tank_low',
      title: 'Tank Level Low',
      message: 'Raw water tank level < 20%. Flow rate may be affected.',
      severity: 'WARNING',
      stage: 'Intake',
      icon: AlertTriangle,
      color: 'text-yellow-500'
    },
    {
        id: 'backwash_done',
        title: 'Backwash Complete',
        message: 'Sand filter backwash cycle finished successfully.',
        severity: 'INFO',
        stage: 'Filtration',
        icon: Info,
        color: 'text-blue-500'
    }
  ];

  return (
    <div className="fixed bottom-8 right-8 z-40">
      <div className="flex flex-col items-end gap-4">
        {simulationMode && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="p-4 rounded-2xl border border-slate-800 bg-slate-950/80 backdrop-blur-xl shadow-2xl w-64"
          >
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 px-1">Trigger Scenarios</h3>
            <div className="space-y-2">
              {scenarios.map((scenario) => (
                <button
                  key={scenario.id}
                  onClick={() => triggerAlarm(scenario)}
                  className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-900 text-left transition-colors group"
                >
                  <div className={`p-1.5 rounded-lg bg-slate-900 group-hover:bg-slate-800 ${scenario.color}`}>
                    <scenario.icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-200">{scenario.title}</p>
                    <p className="text-[10px] text-slate-500 font-medium uppercase tracking-tighter">{scenario.severity}</p>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        <button
          onClick={() => setSimulationMode(!simulationMode)}
          className={`flex items-center gap-3 px-6 py-3 rounded-2xl font-bold shadow-xl transition-all duration-300 ${
            simulationMode 
            ? 'bg-red-600 hover:bg-red-500 text-white shadow-red-900/20' 
            : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/20'
          }`}
        >
          {simulationMode ? (
            <>
              <Square className="w-5 h-5 fill-current" />
              <span>Stop Simulation</span>
            </>
          ) : (
            <>
              <Play className="w-5 h-5 fill-current" />
              <span>Start Simulation</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default SimulationControls;
