import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Thermometer, Droplet, Sprout, Wind, CloudRain, Activity, Beaker } from 'lucide-react';

const App = () => {
  // 1. Initial state setup matching your new JSON architecture
  const [data, setData] = useState({
    temperature: 0,
    humidity: 0,
    moistureRaw: 4095,
    phRaw: 0,
    rainRaw: 4095,
    mq135Raw: 0,
    nitrogen: 0,
    phosphorus: 0,
    potassium: 0
  });

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Helper functions for raw sensor processing
  const getMoisturePercentage = (raw) => Math.round(((4095 - raw) / 4095) * 100);
  const getRainStatus = (raw) => (raw < 2000 ? "Heavy Rain" : raw < 3500 ? "Light Rain" : "Dry");

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Targeted backend endpoint specified by you
        const response = await fetch("http://10.57.44.135/data"); 
        if (!response.ok) throw new Error('Failed to connect to ESP32');
        
        const jsonData = await response.json();
        setData(jsonData);
        
        // Appending real-time points to telemetry tracking array
        setHistory((prev) => {
          const newPoint = {
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            Temp: jsonData.temperature,
            Humidity: jsonData.humidity,
            Nitrogen: jsonData.nitrogen,
            Phosphorus: jsonData.phosphorus,
            Potassium: jsonData.potassium,
          };
          const updated = [...prev, newPoint];
          return updated.length > 15 ? updated.slice(1) : updated;
        });
        
        setLoading(false);
        setError(null);
      } catch (err) {
        setError("Connection Error: Unable to fetch payload metrics from the system hub.");
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 2000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return (
    <div className="flex h-screen items-center justify-center text-white bg-slate-950 font-sans tracking-wide uppercase animate-pulse">
      Initialising System Core Hardware Interface...
    </div>
  );

  if (error) return (
    <div className="flex h-screen items-center justify-center text-red-400 bg-slate-950 p-6 text-center font-medium">
      {error}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-4 md:p-8 font-sans selection:bg-cyan-500/30">
      
      {/* Header System Layout */}
      <header className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 bg-clip-text text-transparent">
            SmartFarm IoT Central
          </h1>
          <p className="text-slate-500 font-medium mt-1 uppercase text-xs tracking-[0.2em]">
            Real-Time Environmental & Soil Nutrient Analysis Gateway
          </p>
        </div>
        <div className="flex items-center gap-3 bg-slate-900/80 border border-slate-800 px-5 py-2.5 rounded-2xl shadow-xl">
          <div className="h-2 w-2 rounded-full bg-green-500 animate-ping"></div>
          <span className="text-xs font-bold text-green-400 uppercase tracking-widest flex items-center gap-2">
            <Activity size={14} /> Nodes Streaming
          </span>
        </div>
      </header>

      {/* Primary Metrics Grid (Atmospheric & Basic Soil Properties) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
        
        {/* Card: Ambient Temperature */}
        <div className="group relative bg-slate-900 border border-slate-800 p-6 rounded-3xl hover:border-orange-500/50 transition-all duration-500 overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-125 transition-transform duration-500">
            <Thermometer size={80} />
          </div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Ambient Temperature</p>
          <div className="flex items-baseline gap-1">
            <h3 className="text-5xl font-light text-orange-400">{data.temperature}</h3>
            <span className="text-xl font-medium text-orange-400/60">°C</span>
          </div>
          <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-slate-600 bg-slate-950 w-fit px-2 py-1 rounded-md">
            STATUS: OPTIMAL
          </div>
        </div>

        {/* Card: Relative Humidity */}
        <div className="group relative bg-slate-900 border border-slate-800 p-6 rounded-3xl hover:border-blue-500/50 transition-all duration-500 overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-125 transition-transform duration-500">
            <Droplet size={80} />
          </div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Relative Humidity</p>
          <div className="flex items-baseline gap-1">
            <h3 className="text-5xl font-light text-blue-400">{data.humidity}</h3>
            <span className="text-xl font-medium text-blue-400/60">%</span>
          </div>
          <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-slate-600 bg-slate-950 w-fit px-2 py-1 rounded-md tracking-tighter uppercase">
            Sensor: DHT Verified
          </div>
        </div>

        {/* Card: Soil Moisture */}
        <div className="group relative bg-slate-900 border border-slate-800 p-6 rounded-3xl hover:border-emerald-500/50 transition-all duration-500 overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-125 transition-transform duration-500">
            <Sprout size={80} />
          </div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Soil Moisture</p>
          <div className="flex items-baseline gap-1">
            <h3 className="text-5xl font-light text-emerald-400">{getMoisturePercentage(data.moistureRaw)}</h3>
            <span className="text-xl font-medium text-emerald-400/60">% Saturation</span>
          </div>
          <p className="text-[10px] font-mono text-slate-600 mt-2">ADC RAW: {data.moistureRaw}</p>
        </div>

        {/* Card: Air Quality Index */}
        <div className="group relative bg-slate-900 border border-slate-800 p-6 rounded-3xl hover:border-purple-500/50 transition-all duration-500 shadow-2xl">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Air Quality Index</p>
          <div className="flex items-baseline gap-1">
            <h3 className="text-5xl font-light text-purple-400">{data.mq135Raw}</h3>
            <span className="text-xl font-medium text-purple-400/60 uppercase">PPM</span>
          </div>
          <p className="text-[10px] font-bold text-purple-500/80 mt-2 tracking-widest">MQ135 ATMOSPHERE CODE</p>
        </div>

        {/* Card: Precipitation Status */}
        <div className="group relative bg-slate-900 border border-slate-800 p-6 rounded-3xl hover:border-cyan-500/50 transition-all duration-500 shadow-2xl">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Precipitation Status</p>
          <h3 className="text-3xl font-bold text-cyan-400 mt-1 uppercase tracking-tight">
            {getRainStatus(data.rainRaw)}
          </h3>
          <p className="text-[10px] font-mono text-slate-600 mt-4 uppercase">Intensity Code: {data.rainRaw}</p>
        </div>

        {/* Card: Soil pH Level */}
        <div className="group relative bg-slate-900 border border-slate-800 p-6 rounded-3xl hover:border-yellow-500/50 transition-all duration-500 shadow-2xl">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Soil pH Level</p>
          <div className="flex items-baseline gap-1">
            <h3 className="text-5xl font-light text-yellow-400">{data.phRaw}</h3>
            <span className="text-sm font-bold text-yellow-600 uppercase ml-2">pH Potential</span>
          </div>
          <p className="text-[10px] font-bold text-amber-500/80 mt-2 uppercase tracking-tighter">Raw Probe Feed</p>
        </div>
      </div>

      {/* --- Advanced Nutrient Analysis Module (NPK Subsystem Layout) --- */}
      <h2 className="text-xs font-extrabold text-slate-400 uppercase tracking-[0.25em] mb-4 flex items-center gap-2">
        <Beaker size={16} className="text-cyan-400" /> Soil NPK Macro-Nutrients Profile
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        
        {/* N-Card (Nitrogen) */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-emerald-500/20 p-6 rounded-3xl shadow-xl hover:border-emerald-500/60 transition-all duration-300">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-black tracking-widest text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-md uppercase">Nitrogen (N)</span>
            <span className="text-xs font-mono text-slate-600">Primary Value</span>
          </div>
          <div className="mt-4 flex items-baseline gap-1">
            <h4 className="text-6xl font-extrabold tracking-tight text-emerald-400">{data.nitrogen}</h4>
            <span className="text-xs font-medium text-slate-500">mg/kg</span>
          </div>
          <div className="mt-4 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${Math.min((data.nitrogen/200)*100, 100)}%` }}></div>
          </div>
        </div>

        {/* P-Card (Phosphorus) */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-sky-500/20 p-6 rounded-3xl shadow-xl hover:border-sky-500/60 transition-all duration-300">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-black tracking-widest text-sky-500 bg-sky-500/10 px-2 py-0.5 rounded-md uppercase">Phosphorus (P)</span>
            <span className="text-xs font-mono text-slate-600">Root Health</span>
          </div>
          <div className="mt-4 flex items-baseline gap-1">
            <h4 className="text-6xl font-extrabold tracking-tight text-sky-400">{data.phosphorus}</h4>
            <span className="text-xs font-medium text-slate-500">mg/kg</span>
          </div>
          <div className="mt-4 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-sky-400 rounded-full" style={{ width: `${Math.min((data.phosphorus/150)*100, 100)}%` }}></div>
          </div>
        </div>

        {/* K-Card (Potassium) */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-indigo-500/20 p-6 rounded-3xl shadow-xl hover:border-indigo-500/60 transition-all duration-300">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-black tracking-widest text-indigo-500 bg-indigo-500/10 px-2 py-0.5 rounded-md uppercase">Potassium (K)</span>
            <span className="text-xs font-mono text-slate-600">Disease Resistance</span>
          </div>
          <div className="mt-4 flex items-baseline gap-1">
            <h4 className="text-6xl font-extrabold tracking-tight text-indigo-400">{data.potassium}</h4>
            <span className="text-xs font-medium text-slate-500">mg/kg</span>
          </div>
          <div className="mt-4 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-400 rounded-full" style={{ width: `${Math.min((data.potassium/250)*100, 100)}%` }}></div>
          </div>
        </div>
      </div>

      {/* Real-time Analytics Recharts Section */}
      <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-[2.5rem] shadow-3xl backdrop-blur-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <h2 className="text-sm font-bold text-slate-300 tracking-wider uppercase">Advanced Stream Telemetry</h2>
          <div className="flex flex-wrap gap-4 text-[10px] font-bold uppercase tracking-widest">
            <span className="flex items-center gap-1.5 text-orange-500"><div className="w-2 h-2 bg-orange-500 rounded-full"></div> Temp</span>
            <span className="flex items-center gap-1.5 text-blue-500"><div className="w-2 h-2 bg-blue-500 rounded-full"></div> Humidity</span>
            <span className="flex items-center gap-1.5 text-emerald-500"><div className="w-2 h-2 bg-emerald-500 rounded-full"></div> Nitrogen</span>
            <span className="flex items-center gap-1.5 text-sky-500"><div className="w-2 h-2 bg-sky-500 rounded-full"></div> Phosphorus</span>
          </div>
        </div>
        
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="4 4" stroke="#1e293b" vertical={false} />
              <XAxis 
                dataKey="time" 
                stroke="#475569" 
                tick={{ fontSize: 9, fontWeight: 'bold' }} 
                axisLine={false}
                tickLine={false}
              />
              <YAxis 
                stroke="#475569" 
                tick={{ fontSize: 9, fontWeight: 'bold' }} 
                axisLine={false}
                tickLine={false}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#020617', 
                  border: '1px solid #1e293b', 
                  borderRadius: '16px'
                }}
                itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
              />
              <Line type="monotone" dataKey="Temp" stroke="#f97316" strokeWidth={3} dot={false} name="Temp (°C)" />
              <Line type="monotone" dataKey="Humidity" stroke="#3b82f6" strokeWidth={3} dot={false} name="Humidity (%)" />
              <Line type="monotone" dataKey="Nitrogen" stroke="#10b981" strokeWidth={2} strokeDasharray="3 3" dot={false} name="Nitrogen (mg/kg)" />
              <Line type="monotone" dataKey="Phosphorus" stroke="#0ea5e9" strokeWidth={2} strokeDasharray="3 3" dot={false} name="Phosphorus (mg/kg)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};

export default App;