import { useState } from 'react';
import { 
  Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, BarChart, Bar, Cell,
  ComposedChart, Line, LineChart
} from 'recharts';
import { Zap, TrendingUp, Lightbulb, FlaskConical, Filter, Leaf } from 'lucide-react';
import { useHmi } from '../context/HmiContext';

const PlantInsights = () => {
  const { history, stages } = useHmi();
  const [activeGraphId, setActiveGraphId] = useState('efficiency');

  // Prepare base data from history
  const chartData = history.map((snap) => {
    const distFlow = snap?.stages?.Distribution?.metrics?.flow || 0;
    const totalEnergy = Object.values(snap?.stages || {}).reduce((acc, s) => acc + (s?.metrics?.flow || 0) * 0.12, 0);
    const pressure = snap?.stages?.Filtration?.metrics?.pressure || 0.5;
    const turbidity = snap?.goldenMetrics?.turbidity || 0.15;

    return {
      time: snap?.timestamp?.split(' ')[0] || '',
      energy: totalEnergy + 5, // Baseline for visibility
      flow: distFlow + 10, // Baseline for visibility
      efficiency: ((distFlow / (totalEnergy || 1)) * 10) + 2, // Baseline for visibility
      pressure: pressure,
      turbidity: turbidity,
      co2: (totalEnergy * 0.42) + 1,
      dosing: (snap?.stages?.Dosing?.metrics?.coagulantFlow || 12.5)
    };
  });

  const recommendations = [
    { id: 'efficiency', label: "Production Efficiency", desc: "Water Production vs Power Cost.", icon: TrendingUp, color: "#3b82f6" },
    { id: 'chemical', label: "Chemical vs Quality", desc: "Dosing rate compared to Water Clarity.", icon: FlaskConical, color: "#a855f7" },
    { id: 'filter', label: "Filter Lifespan", desc: "Pressure rise indicating blockage.", icon: Filter, color: "#f97316" },
    { id: 'co2', label: "CO2 Footprint", desc: "Environmental impact of production.", icon: Leaf, color: "#10b981" }
  ];

  const renderActiveChart = () => {
    switch(activeGraphId) {
        case 'chemical':
            return (
                <ComposedChart data={chartData}>
                    <CartesianGrid stroke="#1e293b" vertical={false} strokeDasharray="3 3" />
                    <XAxis dataKey="time" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }} />
                    <Area type="monotone" dataKey="turbidity" stroke="#a855f7" fill="#a855f7" fillOpacity={0.1} />
                    <Line type="stepAfter" dataKey="dosing" stroke="#ffffff" strokeWidth={2} dot={false} />
                </ComposedChart>
            );
        case 'filter':
            return (
                <LineChart data={chartData}>
                    <CartesianGrid stroke="#1e293b" vertical={false} strokeDasharray="3 3" />
                    <XAxis dataKey="time" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }} />
                    <Line type="monotone" dataKey="pressure" stroke="#f97316" strokeWidth={3} dot={false} />
                </LineChart>
            );
        case 'co2':
            return (
                <BarChart data={chartData}>
                    <CartesianGrid stroke="#1e293b" vertical={false} strokeDasharray="3 3" />
                    <XAxis dataKey="time" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }} />
                    <Bar dataKey="co2" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
            );
        default:
            return (
                <BarChart data={chartData}>
                    <CartesianGrid stroke="#1e293b" vertical={false} strokeDasharray="3 3" />
                    <XAxis dataKey="time" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }} />
                    <Bar dataKey="flow" fill="#3b82f6" fillOpacity={0.4} barSize={20} radius={[4, 4, 0, 0]} />
                    <Bar dataKey="efficiency" fill="#3b82f6" barSize={10} radius={[4, 4, 0, 0]} />
                </BarChart>
            );
    }
  };

  const activeInfo = recommendations.find(r => r.id === activeGraphId);

  return (
    <div className="space-y-6 mt-10 mb-20">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ENERGY CONSUMPTION: LINE GRAPH */}
        <div className="lg:col-span-2 p-8 rounded-3xl bg-slate-900/40 border border-slate-800 backdrop-blur-md">
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-yellow-500/10 text-yellow-500 border border-yellow-500/20">
                        <Zap size={20} />
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-white uppercase tracking-widest">Energy Consumption</h3>
                        <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">Real-time kW/h Trend</p>
                    </div>
                </div>
            </div>
            <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <XAxis dataKey="time" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                        <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }} />
                        <Line type="monotone" dataKey="energy" stroke="#eab308" strokeWidth={3} dot={false} animationDuration={1000} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* STAGE LOAD: BAR GRAPH */}
        <div className="p-8 rounded-3xl bg-slate-900/40 border border-slate-800 backdrop-blur-md">
            <h3 className="text-sm font-black text-white uppercase tracking-widest mb-8 text-center">Stage Distribution</h3>
            <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={Object.entries(stages || {}).map(([name, data]) => ({
                        name,
                        consumption: (data?.metrics?.flow || 500) * (name === 'Filtration' ? 0.25 : 0.1)
                    }))}>
                        <CartesianGrid stroke="#1e293b" vertical={false} strokeDasharray="3 3" />
                        <XAxis dataKey="name" stroke="#475569" fontSize={9} tickLine={false} axisLine={false} />
                        <YAxis hide />
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b' }} />
                        <Bar dataKey="consumption" radius={[4, 4, 0, 0]} barSize={30}>
                            {Object.keys(stages || {}).map((name, index) => (
                                <Cell key={index} fill={name === 'Filtration' ? '#3b82f6' : '#6366f1'} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>

      {/* DYNAMIC ANALYTICS BOX */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-8 rounded-3xl bg-slate-900/40 border border-slate-800 backdrop-blur-md">
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-800 text-white" style={{ color: activeInfo.color }}>
                        <activeInfo.icon size={20} />
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-white uppercase tracking-widest">{activeInfo.label}</h3>
                        <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">{activeInfo.desc}</p>
                    </div>
                </div>
            </div>
            <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    {renderActiveChart()}
                </ResponsiveContainer>
            </div>
        </div>

        <div className="p-8 rounded-3xl bg-slate-900/40 border border-slate-800 backdrop-blur-md flex flex-col">
            <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6 flex items-center gap-2">
                <Lightbulb size={18} className="text-yellow-500" />
                Select Analytics View
            </h3>
            <div className="space-y-4 flex-1">
                {recommendations.map((item) => (
                    <button 
                        key={item.id} 
                        onClick={() => setActiveGraphId(item.id)}
                        className={`w-full p-4 rounded-2xl border text-left transition-all group flex items-center gap-4 ${
                            activeGraphId === item.id ? 'border-blue-500 bg-blue-500/10' : 'border-slate-800 bg-slate-950/50 hover:border-slate-700'
                        }`}
                    >
                        <div className={`p-2.5 rounded-xl transition-colors ${activeGraphId === item.id ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-500 group-hover:text-slate-300'}`}>
                            <item.icon size={18} />
                        </div>
                        <div className="flex-1">
                            <span className={`text-xs font-bold ${activeGraphId === item.id ? 'text-white' : 'text-slate-400'}`}>{item.label}</span>
                            <p className="text-[10px] text-slate-500 font-medium leading-relaxed mt-0.5">{item.desc}</p>
                        </div>
                    </button>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};

export default PlantInsights;
