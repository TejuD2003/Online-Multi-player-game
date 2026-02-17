import { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import api from "../api/axios";
import { MatchContext } from "../context/MatchContext";

export default function ConnectFour() {
  const navigate = useNavigate();
  const { handleGameEnd } = useContext(MatchContext);
  const ROWS = 6, COLS = 7;
  const [board, setBoard] = useState(Array(ROWS).fill().map(() => Array(COLS).fill(null)));
  const [turn, setTurn] = useState("Red");
  const [winner, setWinner] = useState(null);
  const [startTime] = useState(Date.now());

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  const checkWinner = (b) => {
    // Horizontal
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS - 3; c++) {
        if (b[r][c] && b[r][c] === b[r][c+1] && b[r][c] === b[r][c+2] && b[r][c] === b[r][c+3]) return b[r][c];
      }
    }
    // Vertical
    for (let r = 0; r < ROWS - 3; r++) {
      for (let c = 0; c < COLS; c++) {
        if (b[r][c] && b[r][c] === b[r+1][c] && b[r][c] === b[r+2][c] && b[r][c] === b[r+3][c]) return b[r][c];
      }
    }
    // Diagonal down-right
    for (let r = 0; r < ROWS - 3; r++) {
      for (let c = 0; c < COLS - 3; c++) {
        if (b[r][c] && b[r][c] === b[r+1][c+1] && b[r][c] === b[r+2][c+2] && b[r][c] === b[r+3][c+3]) return b[r][c];
      }
    }
    // Diagonal up-right
    for (let r = 3; r < ROWS; r++) {
      for (let c = 0; c < COLS - 3; c++) {
        if (b[r][c] && b[r][c] === b[r-1][c+1] && b[r][c] === b[r-2][c+2] && b[r][c] === b[r-3][c+3]) return b[r][c];
      }
    }
    return null;
  };

  const handleDrop = (col) => {
    if (winner) return;
    const newBoard = board.map(row => [...row]);
    let dropped = false;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (!newBoard[r][col]) {
        newBoard[r][col] = turn;
        dropped = true;
        break;
      }
    }
    if (!dropped) return;

    const win = checkWinner(newBoard);
    setBoard(newBoard);
    if (win) {
      setWinner(win);
      saveResult(win);
    } else {
      setTurn(turn === "Red" ? "Yellow" : "Red");
    }
  };

  const saveResult = async (win) => {
    const duration = Math.floor((Date.now() - startTime) / 1000);
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const username = localStorage.getItem('username') || 'Player 1';
    
    try {
      await api.post("/game/result", {
        gameType: "connectfour",
        players: [user.id || user._id || "anonymous"],
        winnerId: win === "Red" ? (user.id || user._id) : null,
        duration: duration,
        metadata: { winnerColor: win }
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });

      if (handleGameEnd) {
        handleGameEnd({
          player1: username,
          player2: 'Opponent',
          winner: win === 'Red' ? username : 'Opponent',
          gameType: 'connectfour'
        });
      }
    } catch (err) {
      console.error("Error saving result:", err);
    }
  };

  const resetGame = () => {
    setBoard(Array(ROWS).fill().map(() => Array(COLS).fill(null)));
    setTurn("Red");
    setWinner(null);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <Navbar />
      <div className="flex-grow flex flex-col items-center justify-center p-6">
        <div className="card max-w-2xl w-full">
          <div className="text-center mb-6">
            <h2 className="text-3xl font-black text-purple-700 uppercase italic">Connect Four</h2>
            <p className="text-gray-400 font-bold text-xs tracking-widest mt-1">LOCAL MULTIPLAYER</p>
          </div>

          <div className="flex justify-around items-center mb-8">
            <div className={`flex flex-col items-center transition-all ${turn === 'Red' ? 'scale-110' : 'opacity-40'}`}>
              <div className="w-10 h-10 rounded-full bg-red-500 shadow-lg border-2 border-red-700"></div>
              <span className="mt-1 font-bold text-red-600">RED</span>
            </div>
            <div className="text-gray-300 font-black text-xl italic">VS</div>
            <div className={`flex flex-col items-center transition-all ${turn === 'Yellow' ? 'scale-110' : 'opacity-40'}`}>
              <div className="w-10 h-10 rounded-full bg-yellow-400 shadow-lg border-2 border-yellow-600"></div>
              <span className="mt-1 font-bold text-yellow-600">YELLOW</span>
            </div>
          </div>

          <div className="bg-blue-800 p-4 rounded-2xl shadow-2xl border-b-8 border-blue-900 mx-auto" style={{ width: 'fit-content' }}>
            <div className="grid grid-cols-7 gap-3">
              {board[0].map((_, col) => (
                <button 
                  key={`drop-${col}`} 
                  onClick={() => handleDrop(col)}
                  className={`h-8 rounded-lg bg-blue-700 hover:bg-white/20 transition-colors flex items-center justify-center text-white ${winner ? 'cursor-default opacity-0' : 'cursor-pointer'}`}
                >
                  ↓
                </button>
              ))}
              
              {board.map((row, r) => (
                row.map((cell, c) => (
                  <div key={`${r}-${c}`} className="w-12 h-12 bg-blue-900 rounded-full flex items-center justify-center shadow-inner overflow-hidden">
                    <div className={`w-10 h-10 rounded-full transition-all duration-300 transform ${
                      cell === "Red" ? "bg-red-500 shadow-[inset_-2px_-2px_6px_rgba(0,0,0,0.5)] translate-y-0" : 
                      cell === "Yellow" ? "bg-yellow-400 shadow-[inset_-2px_-2px_6px_rgba(0,0,0,0.5)] translate-y-0" : 
                      "bg-blue-950 -translate-y-1"
                    }`}></div>
                  </div>
                ))
              ))}
            </div>
          </div>

          <div className="mt-8 text-center">
            {winner ? (
              <div className="animate-bounce">
                <p className={`text-2xl font-black ${winner === 'Red' ? 'text-red-600' : 'text-yellow-600'}`}>
                  {winner.toUpperCase()} WINS! 🎊
                </p>
                <button className="btn btn-purple mt-4 w-full" onClick={resetGame}>
                  Play Again
                </button>
              </div>
            ) : (
              <p className="text-gray-500 font-bold uppercase tracking-widest text-sm">
                Waiting for <span className={turn === 'Red' ? 'text-red-600' : 'text-yellow-600'}>{turn}</span> to drop...
              </p>
            )}
          </div>

          <button 
            className="mt-6 w-full text-sm font-bold text-gray-400 hover:text-red-500 transition-colors uppercase tracking-widest"
            onClick={() => navigate("/")}
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
