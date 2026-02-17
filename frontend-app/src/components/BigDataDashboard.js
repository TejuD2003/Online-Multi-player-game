import React, { useState, useEffect } from 'react';
import axios from '../api/axios';
import Navbar from './Navbar';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
  AreaChart, Area
} from 'recharts';

const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

export default function BigDataDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await axios.get('/analytics/spark');
        setAnalytics(res.data);
      } catch (err) {
        console.error("Error fetching analytics", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center text-white">
      <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500 mb-4"></div>
      <p className="text-xl font-mono tracking-widest uppercase animate-pulse">Initializing Spark v3.5.0...</p>
    </div>
  );

  const dataArray = analytics?.data ? (Array.isArray(analytics.data) ? analytics.data : Object.values(analytics.data)) : [];
  
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <div className="flex-grow p-4 md:p-8 max-w-7xl mx-auto w-full">
        
        <header className="mb-10 text-center md:text-left flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-block px-3 py-1 bg-blue-600 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-full mb-2">
              Pipeline: {analytics?.processedBy?.includes('Fallback') ? 'Simulation Mode' : 'Production Engine'}
            </div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tighter italic">SPARK ANALYTICS</h1>
            <p className="text-gray-500 font-medium">Big Data Intelligence Dashboard</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Analysis Engine</p>
            <p className="text-sm font-mono text-blue-600 font-bold">{analytics?.processedBy || 'Apache Spark'}</p>
          </div>
        </header>

        {/* Visualization Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
           {/* Popularity Bar Chart */}
           <div className="card border-none bg-white p-6 shadow-sm">
              <h2 className="text-lg font-black mb-6 flex items-center gap-2 uppercase tracking-tight">
                <span className="w-1.5 h-6 bg-blue-600 rounded-full"></span>
                Game Popularity (Sessions)
              </h2>
              <div className="h-64 w-full">
                {dataArray.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dataArray}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                      <XAxis dataKey="gameType" axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 'bold'}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                      <Tooltip 
                        contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}}
                        cursor={{fill: '#f8fafc'}}
                      />
                      <Bar dataKey="totalPlays" fill="#4F46E5" radius={[4, 4, 0, 0]} barSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400">No data available</div>
                )}
              </div>
           </div>

           {/* Average Duration Area Chart */}
           <div className="card border-none bg-white p-6 shadow-sm">
              <h2 className="text-lg font-black mb-6 flex items-center gap-2 uppercase tracking-tight">
                <span className="w-1.5 h-6 bg-orange-500 rounded-full"></span>
                Average Game Duration (Seconds)
              </h2>
              <div className="h-64 w-full">
                {dataArray.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dataArray}>
                      <defs>
                        <linearGradient id="colorDuration" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#F59E0B" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                      <XAxis dataKey="gameType" axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 'bold'}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                      <Tooltip />
                      <Area type="monotone" dataKey="avgDuration" stroke="#F59E0B" fillOpacity={1} fill="url(#colorDuration)" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400">No data available</div>
                )}
              </div>
           </div>

           {/* Points Distribution Pie Chart */}
           <div className="card border-none bg-white p-6 shadow-sm">
              <h2 className="text-lg font-black mb-6 flex items-center gap-2 uppercase tracking-tight">
                <span className="w-1.5 h-6 bg-green-500 rounded-full"></span>
                Points Distribution
              </h2>
              <div className="h-64 w-full">
                {dataArray.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={dataArray}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="totalPoints"
                        nameKey="gameType"
                      >
                        {dataArray.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" height={36}/>
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400">No data available</div>
                )}
              </div>
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {dataArray.map((item, idx) => (
            <div key={idx} className="card border-none bg-white overflow-hidden group hover:bg-gray-900 transition-all duration-300 shadow-sm hover:shadow-xl">
              <div className="p-6 relative z-10">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xs font-black uppercase text-indigo-600 group-hover:text-blue-400 tracking-[0.3em]">
                    {item.gameType}
                  </h3>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <span className="text-3xl font-black text-gray-900 group-hover:text-white transition-colors">
                      {item.totalPoints}
                    </span>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
                      Total Points
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 border-t border-gray-50 pt-4 group-hover:border-gray-800">
                    <div>
                      <span className="text-md font-bold text-gray-800 group-hover:text-white block">
                        {Math.round(item.winRate)}%
                      </span>
                      <p className="text-[9px] font-bold text-gray-400 uppercase">Win Rate</p>
                    </div>
                    <div>
                      <span className="text-md font-bold text-gray-800 group-hover:text-white block">
                        {item.avgPlayersPerGame?.toFixed(1) || 'N/A'}
                      </span>
                      <p className="text-[9px] font-bold text-gray-400 uppercase">Avg Players</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-gray-900 text-white p-8 rounded-3xl shadow-2xl relative overflow-hidden">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <span className="text-blue-500">⚡</span> PySpark Engine Logic
            </h2>
            <div className="font-mono text-sm leading-relaxed overflow-x-auto mb-8 bg-black/30 p-6 rounded-xl border border-gray-800">
              <p className="text-blue-400"># Game Telemetry Aggregation Pipeline</p>
              <p className="text-purple-400">df = spark.read.format(<span className="text-green-400">"mongodb"</span>).load()</p>
              <p className="mt-2 text-gray-300">analytics = df.groupBy(<span className="text-green-400">"gameType"</span>).agg(</p>
              <p className="pl-8 text-yellow-300">count(<span className="text-green-400">"*"</span>).alias(<span className="text-green-400">"totalPlays"</span>),</p>
              <p className="pl-8 text-yellow-300">avg(size(col(<span className="text-green-400">"players"</span>))).alias(<span className="text-green-400">"avgPlayers"</span>)</p>
              <p className="text-gray-300">)</p>
            </div>

            <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-4">Live Cluster Output (JSON)</h3>
            <pre className="bg-black/50 p-4 rounded-lg text-[10px] text-green-500 overflow-x-auto border border-gray-800">
              {JSON.stringify(analytics, null, 2)}
            </pre>
        </div>
      </div>
    </div>
  );
}

