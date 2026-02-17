import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Leaderboard() {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get("/leaderboard/global");
        setLeaders(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Leaderboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="card border-t-4 border-blue-600">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          🏆 Global Rankings
        </h2>
        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">TOP 20</span>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : leaders.length === 0 ? (
        <div className="text-center py-8 text-gray-500 italic">
          No players found yet
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-gray-400 uppercase text-xs tracking-wider border-b border-gray-100">
                <th className="pb-3 font-semibold">Rank</th>
                <th className="pb-3 font-semibold">Player</th>
                <th className="pb-3 font-semibold text-right">Pts</th>
                <th className="pb-3 font-semibold text-right">W/L</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {leaders.map((p, i) => (
                <tr key={p._id || i} className="hover:bg-blue-50/50 transition-colors group">
                  <td className="py-3 font-bold text-gray-400 group-hover:text-blue-600">
                    #{i + 1}
                  </td>
                  <td className="py-3 font-semibold text-gray-700">
                    {p.username || 'Anonymous'}
                  </td>
                  <td className="py-3 text-right font-mono font-bold text-blue-600">
                    {p.stats?.totalPoints || 0}
                  </td>
                  <td className="py-3 text-right text-gray-500 font-medium">
                    <span className="text-green-600">{p.stats?.totalWins || 0}</span>
                    <span className="mx-1">/</span>
                    <span className="text-red-600">{p.stats?.totalLosses || 0}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      <div className="mt-6 pt-4 border-t border-gray-100 text-center">
        <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">
          Updated in Real-time
        </p>
      </div>
    </div>
  );
}
