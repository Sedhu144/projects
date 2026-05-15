import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ArrowRight, Settings, Droplets, FlaskConical, Filter, ShieldCheck, Truck } from 'lucide-react';
import { useHmi } from './context/HmiContext';
import Dashboard from './components/Dashboard';

const Configuration = ({ onComplete }) => {
  const { config, setConfig } = useHmi();
  const [step, setStep] = useState(1);

  const factoryTypes = [
    { id: 'water', name: 'Water Treatment Plant', active: true, icon: Droplets },
    { id: 'power', name: 'Nuclear Power Station', active: true, icon: Settings },
    { id: 'oil', name: 'Oil & Gas Refinery', active: true, icon: Settings },
    { id: 'food', name: 'Food Processing', active: true, icon: Settings },
    { id: 'waste', name: 'Waste Management', active: true, icon: Settings },
  ];

  const machinery = [
    { id: 'Intake', name: 'Intake Pumps & Raw Water Tanks', icon: Droplets },
    { id: 'Dosing', name: 'Chemical Dosing Pumps & Mixers', icon: FlaskConical },
    { id: 'Filtration', name: 'Sand Filters & Backwash Pumps', icon: Filter },
    { id: 'Disinfection', name: 'Chlorine Analyzers & UV Units', icon: ShieldCheck },
    { id: 'Distribution', name: 'Distribution Pumps & Reservoirs', icon: Truck },
  ];

  const toggleMachine = (id) => {
    setConfig(prev => {
        const selected = prev.selectedStages.includes(id)
            ? prev.selectedStages.filter(s => s !== id)
            : [...prev.selectedStages, id];
        return { ...prev, selectedStages: selected };
    });
  };

  return (
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-4xl bg-slate-900/40 border border-slate-800 rounded-3xl p-12 backdrop-blur-xl"
      >
        <div className="flex justify-between items-center mb-12">
            <div>
                <h1 className="text-4xl font-black text-white tracking-tight mb-2">
                    {step === 1 ? 'Plant Monitor' : 'CorePlus'} 
                    <span className="text-blue-500 text-base font-bold ml-2 px-2 py-0.5 border border-blue-500/30 rounded-lg">Setup</span>
                </h1>
                <p className="text-slate-500">Configure your "Quiet" HMI environment</p>
            </div>
            <div className="flex gap-2">
                {[1, 2].map(i => (
                    <div key={i} className={`w-8 h-1.5 rounded-full transition-all duration-500 ${step >= i ? 'bg-blue-500' : 'bg-slate-800'}`} />
                ))}
            </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <h2 className="text-xl font-bold text-slate-100 mb-6">Select Factory Type</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {factoryTypes.map((type) => (
                  <button
                    key={type.id}
                    disabled={type.id !== 'water'}
                    onClick={() => setStep(2)}
                    className={`relative p-6 rounded-2xl border text-left transition-all ${
                      type.id === 'water' 
                      ? 'border-blue-500/50 bg-blue-500/5 hover:bg-blue-500/10 cursor-pointer shadow-[0_0_20px_rgba(59,130,246,0.1)]' 
                      : 'border-blue-500/20 bg-blue-500/5 opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-xl ${type.active ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-800 text-slate-500'}`}>
                            <type.icon className="w-6 h-6" />
                        </div>
                        <div>
                            <span className="block text-lg font-bold text-white">{type.name}</span>
                            <span className="text-xs text-slate-500">Ready to configure</span>
                        </div>
                    </div>
                    {type.active && <Check className="absolute top-6 right-6 w-5 h-5 text-blue-500" />}
                  </button>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-100">Select Machinery Components</h2>
                <button onClick={() => setStep(1)} className="text-xs text-slate-500 hover:text-white underline underline-offset-4">Change Factory Type</button>
              </div>
              <div className="space-y-3">
                {machinery.map((machine) => (
                  <button
                    key={machine.id}
                    onClick={() => toggleMachine(machine.id)}
                    className={`w-full p-5 rounded-2xl border flex items-center justify-between transition-all ${
                      config.selectedStages.includes(machine.id)
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-slate-800 bg-slate-900/20 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                        <div className={`p-2.5 rounded-lg ${config.selectedStages.includes(machine.id) ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-800 text-slate-500'}`}>
                            <machine.icon className="w-5 h-5" />
                        </div>
                        <span className={`font-bold ${config.selectedStages.includes(machine.id) ? 'text-white' : 'text-slate-400'}`}>{machine.name}</span>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                        config.selectedStages.includes(machine.id) ? 'border-blue-500 bg-blue-500' : 'border-slate-800'
                    }`}>
                        {config.selectedStages.includes(machine.id) && <Check className="w-4 h-4 text-white" />}
                    </div>
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-4 mt-10">
                <button
                    onClick={() => setStep(1)}
                    className="py-5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold transition-all flex items-center justify-center gap-2"
                >
                    Back
                </button>
                <button
                    disabled={config.selectedStages.length === 0}
                    onClick={onComplete}
                    className="py-5 rounded-2xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black text-xl flex items-center justify-center gap-3 transition-all shadow-[0_10px_30px_rgba(37,99,235,0.3)] hover:-translate-y-1"
                >
                    Launch Dashboard
                    <ArrowRight className="w-6 h-6" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

const App = () => {
  const [isConfigured, setIsConfigured] = useState(false);

  return (
    <div className="w-full">
      {isConfigured ? (
        <Dashboard onBack={() => setIsConfigured(false)} />
      ) : (
        <Configuration onComplete={() => setIsConfigured(true)} />
      )}
    </div>
  );
};

export default App;
