import { Pause, RotateCcw, Clock, FastForward, Rewind } from 'lucide-react';
import { useHmi } from '../context/HmiContext';

const PlaybackController = () => {
  const { history, playbackIndex, setPlaybackIndex, isPlaybackMode, simulationMode } = useHmi();

  if (!simulationMode || history.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-80 right-0 p-6 bg-slate-950/80 backdrop-blur-xl border-t border-slate-800 z-50">
      <div className="max-w-6xl mx-auto flex items-center gap-8">
        <div className="flex items-center gap-4">
            <button 
                onClick={() => setPlaybackIndex(-1)}
                className={`p-2 rounded-lg transition-all ${!isPlaybackMode ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'bg-slate-900 text-slate-500 hover:text-slate-300'}`}
            >
                <div className="flex items-center gap-2 px-2">
                    <Activity size={16} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Live</span>
                </div>
            </button>
            <div className="h-8 w-[1px] bg-slate-800" />
            <div className="flex items-center gap-2">
                <button className="p-1.5 rounded hover:bg-slate-800 text-slate-500"><Rewind size={16} /></button>
                <button className="p-2 rounded-full bg-slate-800 text-white"><Pause size={18} /></button>
                <button className="p-1.5 rounded hover:bg-slate-800 text-slate-500"><FastForward size={16} /></button>
            </div>
        </div>

        <div className="flex-1 flex flex-col gap-2">
            <div className="flex justify-between items-end">
                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    <Clock size={12} />
                    {isPlaybackMode ? `Playback: ${history[playbackIndex]?.timestamp || '...'}` : 'Real-time Stream'}
                </span>
                <span className="text-[9px] font-bold text-slate-600 uppercase">
                    - {Math.max(0, (history.length - 1 - (isPlaybackMode ? playbackIndex : history.length - 1)) * 2)}s
                </span>
            </div>
            <div className="relative h-6 flex items-center">
                <input 
                    type="range"
                    min="0"
                    max={history.length - 1}
                    value={isPlaybackMode ? playbackIndex : history.length - 1}
                    onChange={(e) => setPlaybackIndex(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-slate-800 rounded-full appearance-none cursor-pointer accent-blue-500 hover:accent-blue-400"
                />
                {/* Event Markers could go here */}
            </div>
        </div>

        <div className="flex items-center gap-3">
            <div className="text-right">
                <p className="text-[9px] font-black text-slate-500 uppercase">Buffer State</p>
                <p className="text-xs font-mono font-bold text-emerald-500">{history.length * 2}s</p>
            </div>
            <RotateCcw 
                size={18} 
                className="text-slate-600 hover:text-white cursor-pointer transition-colors" 
                onClick={() => setPlaybackIndex(0)}
            />
        </div>
      </div>
    </div>
  );
};

// Internal Activity icon because I forgot to import it from lucide in the component above
const Activity = ({ size }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
);

export default PlaybackController;
