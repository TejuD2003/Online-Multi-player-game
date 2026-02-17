import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Leaderboard from "../components/Leaderboard";
import { MatchContext } from "../context/MatchContext";

const GAMES = [
  { id: 'tictactoe', name: 'Tic-Tac-Toe', path: '/tictactoe', icon: '⭕', color: 'bg-blue-100 text-blue-600', btnColor: 'btn' },
  { id: 'connectfour', name: 'Connect Four', path: '/connectfour', icon: '🟡', color: 'bg-yellow-100 text-yellow-600', btnColor: 'btn-purple' },
  { id: 'pong', name: 'Pong', path: '/pong', icon: '🏓', color: 'bg-gray-100 text-gray-600', btnColor: 'btn-red' },
  { id: 'snake', name: 'Snake Retro', path: '/snake', icon: '🐍', color: 'bg-green-100 text-green-600', btnColor: 'btn-green' },
];

export default function Dashboard() {
  const { matches } = useContext(MatchContext);
  const navigate = useNavigate();
  const username = localStorage.getItem('username');

  const createPrivateGame = () => {
    const randomRoomId = Math.random().toString(36).substring(2, 9).toUpperCase();
    navigate(`/tictactoe/${randomRoomId}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <Navbar />
      
      <header className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white py-12 px-6 shadow-lg mb-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-2">Welcome Back, {username || 'Player'}!</h1>
          <p className="text-blue-100 text-lg">Ready for another challenge? Choose your game and start playing.</p>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Content: Games */}
        <div className="lg:col-span-2 space-y-8">
          <section>
            <div className="flex justify-between items-end mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Available Games</h2>
              <Link to="/analytics" className="text-purple-600 font-semibold hover:underline flex items-center gap-1">
                📊 View Analytics Engine
              </Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {GAMES.map((game) => (
                <div key={game.id} className="game-card group">
                  <div className={`w-16 h-16 ${game.color} rounded-2xl flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform`}>
                    {game.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-2">{game.name}</h3>
                  <p className="text-gray-500 text-sm text-center mb-6">Play with friends locally or challenge yourself.</p>
                  
                  <div className="flex flex-col gap-2 w-full">
                    <Link to={game.path} className={`w-full btn ${game.btnColor}`}>
                      Play Locally
                    </Link>
                    {game.id === 'tictactoe' && (
                      <button 
                        onClick={createPrivateGame}
                        className="w-full btn bg-indigo-600 text-white hover:bg-indigo-700"
                      >
                        Create Online Game
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Recent Activity */}
          <section className="card">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              🕒 Recent Match Activity
            </h3>
            {matches.length === 0 ? (
              <div className="text-center py-8 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                <p className="text-gray-500">No matches recorded yet. Start a game to see results here!</p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-gray-100">
                <ul className="divide-y divide-gray-100">
                  {matches.slice(0, 5).map((m, i) => (
                    <li key={i} className="p-4 hover:bg-gray-50 transition-colors flex justify-between items-center">
                      <div>
                        <span className="font-medium text-gray-700">{m.player1}</span>
                        <span className="mx-2 text-gray-400 font-light">vs</span>
                        <span className="font-medium text-gray-700">{m.player2}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs uppercase text-gray-400 block mb-1">Winner</span>
                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-bold">
                          {m.winner}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>

        {/* Sidebar: Leaderboard */}
        <div className="space-y-8">
           <Leaderboard />
           
           <div className="card bg-gradient-to-br from-purple-600 to-indigo-700 text-white border-none">
              <h3 className="text-xl font-bold mb-2">Big Data Engine</h3>
              <p className="text-purple-100 text-sm mb-6">
                Our Spark v3.5.0 powered analysis pipeline processes millions of game events in real-time.
              </p>
              <Link to="/analytics" className="btn bg-white text-purple-700 hover:bg-purple-50 w-full">
                View Insights
              </Link>
           </div>
        </div>

      </div>
    </div>
  );
}
