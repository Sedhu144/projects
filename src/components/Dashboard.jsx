import { motion } from 'framer-motion';
import { Moon, Contrast, Shield, Activity } from 'lucide-react';
import Sidebar from './Sidebar';
import StageOverview from './StageOverview';
import AlarmOverlay from './AlarmOverlay';
import SimulationControls from './SimulationControls';
import PlaybackController from './PlaybackController';
import PlantInsights from './PlantInsights';
import { useHmi } from '../context/HmiContext';

const Dashboard = ({ onBack }) => {
  const { theme, setTheme, isPlaybackMode } = useHmi();

  const isHighContrast = theme === 'high-contrast';

  return (
    <div className={`flex h-screen transition-colors duration-500 overflow-hidden font-sans ${
        isHighContrast ? 'bg-black text-white' : 'bg-[#09090b] text-slate-200'
    }`}>
      <Sidebar />
      
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Header */}
        <header className={`h-20 border-b flex items-center justify-between px-10 transition-colors ${
            isHighContrast ? 'border-white bg-black' : 'border-slate-800 bg-slate-950/20'
        }`}>
          <div className="flex items-center gap-8">
            <button 
                onClick={onBack}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all text-[10px] font-black uppercase tracking-widest border border-slate-700"
            >
                Back
            </button>
            <div>
                <h2 className={`text-xl font-black tracking-tight ${isHighContrast ? 'text-white' : 'text-white'}`}>Plant Operations</h2>
                <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">WTP-72 North Sector</span>
                </div>
            </div>
            {isPlaybackMode && (
                <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-2 px-3 py-1 rounded-full bg-orange-600/20 border border-orange-500/30 text-orange-500 text-[10px] font-black uppercase tracking-tighter"
                >
                    <Activity size={12} className="animate-pulse" />
                    Viewing Historical Buffer
                </motion.div>
            )}
          </div>
          
          <div className="flex items-center gap-8">
            {/* Theme & Collaboration Controls */}
            <div className="flex items-center gap-2 p-1 bg-slate-900/50 rounded-xl border border-slate-800">
                <button 
                    onClick={() => setTheme('standard')}
                    className={`p-2 rounded-lg transition-all ${theme === 'standard' ? 'bg-slate-800 text-blue-400' : 'text-slate-600'}`}
                    title="Standard Mode"
                >
                    <Moon size={16} />
                </button>
                <button 
                    onClick={() => setTheme('high-contrast')}
                    className={`p-2 rounded-lg transition-all ${theme === 'high-contrast' ? 'bg-white text-black' : 'text-slate-600'}`}
                    title="High Contrast Mode"
                >
                    <Contrast size={16} />
                </button>
            </div>

            <div className="flex items-center gap-3 pr-6 border-r border-slate-800">
                <div className="flex -space-x-2">
                    {[1, 2].map((i) => (
                        <div key={i} className="w-8 h-8 rounded-full border-2 border-slate-950 bg-slate-800 flex items-center justify-center overflow-hidden ring-2 ring-blue-500/20">
                            <img src={`https://i.pravatar.cc/100?u=${i+10}`} alt="User" />
                        </div>
                    ))}
                    <div className="w-8 h-8 rounded-full border-2 border-slate-950 bg-slate-900 flex items-center justify-center text-[10px] font-bold text-slate-500">
                        +4
                    </div>
                </div>
                <div className="text-[10px] font-black text-slate-500 uppercase">Remote Teams</div>
            </div>

            <div className="text-right">
              <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Global Clock</p>
              <p className="text-sm font-mono font-black text-slate-300">
                {new Date().toLocaleTimeString()}
              </p>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-10 custom-scrollbar pb-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="mb-10 flex justify-between items-end">
              <div>
                <h1 className={`text-4xl font-black tracking-tighter ${isHighContrast ? 'text-white' : 'text-white'}`}>
                    System Health <span className="text-blue-500">Real-time</span>
                </h1>
                <p className="text-slate-500 mt-2 font-medium">Enterprise SCADA monitoring for water purification stages.</p>
              </div>
              <div className="flex gap-3">
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-[10px] font-black text-slate-400">
                    <Shield size={14} className="text-emerald-500" />
                    ISO 27001 SECURE
                </div>
              </div>
            </div>

            <StageOverview />
            
            <PlantInsights />

          </motion.div>
        </div>

        <AlarmOverlay />
        <SimulationControls />
        <PlaybackController />
      </main>
    </div>
  );
};

export default Dashboard;
