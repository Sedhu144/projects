import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, X, Power, ArrowRight, RefreshCcw, LogOut } from 'lucide-react';
import { useHmi } from '../context/HmiContext';

const AlarmOverlay = () => {
  const { activeAlarms, resolveAlarm, dismissAlarm, dismissedAlarms } = useHmi();
  
  const criticalAlarms = activeAlarms.filter(a => a.severity === 'CRITICAL' && !dismissedAlarms.has(a.id));

  if (criticalAlarms.length === 0) return null;

  // Show the most recent critical alarm
  const alarm = criticalAlarms[criticalAlarms.length - 1];

  const handleAction = () => {
    resolveAlarm(alarm.id);
  };

  const handleDismiss = () => {
    dismissAlarm(alarm.id);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-red-950/40 backdrop-blur-md"
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="relative w-full max-w-lg p-8 rounded-3xl border border-red-500 bg-slate-950 shadow-[0_0_50px_rgba(239,68,68,0.4)] overflow-hidden"
        >
          {/* Animated Background Element */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,rgba(239,68,68,0.15),transparent_70%)]" />
          
          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="w-20 h-20 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center mb-6 animate-pulse">
              <ShieldAlert className="w-10 h-10 text-red-500" />
            </div>

            <div className="mb-8">
              <span className="inline-block px-3 py-1 rounded-full bg-red-500/20 text-red-500 text-[10px] font-bold uppercase tracking-widest mb-4">
                Critical Alert
              </span>
              <h2 className="text-3xl font-bold text-white mb-3">{alarm.title}</h2>
              <p className="text-slate-400 text-lg leading-relaxed">
                {alarm.message}
              </p>
            </div>

            <div className="w-full grid grid-cols-1 gap-4">
              <button
                onClick={handleAction}
                className="group relative flex items-center justify-center gap-3 w-full py-4 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-bold text-lg transition-all shadow-[0_10px_20px_rgba(220,38,38,0.3)] hover:shadow-[0_15px_25px_rgba(220,38,38,0.4)] hover:-translate-y-0.5 active:translate-y-0"
              >
                {alarm.actionIcon === 'power' && <Power className="w-5 h-5" />}
                {alarm.actionIcon === 'switch' && <RefreshCcw className="w-5 h-5" />}
                {alarm.actionIcon === 'evac' && <LogOut className="w-5 h-5" />}
                <span>{alarm.actionText || 'Acknowledge & Resolve'}</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              
              <button
                onClick={handleDismiss}
                className="w-full py-4 rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 font-medium hover:bg-slate-800 hover:text-white transition-all"
              >
                Ignore Once
              </button>
            </div>
          </div>

          <button
            onClick={handleDismiss}
            className="absolute top-6 right-6 p-2 rounded-full bg-slate-900/50 border border-slate-800 text-slate-500 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AlarmOverlay;
