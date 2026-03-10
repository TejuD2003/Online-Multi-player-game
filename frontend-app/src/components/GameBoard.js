import { useState, useEffect } from "react";
import { io } from "socket.io-client";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "./Navbar";
import api from "../api/axios";

// Using localhost for reliability in development, or env variable if exists
const socket = io(process.env.REACT_APP_SOCKET_URL || "http://localhost:5000");

export default function GameBoard() {
  const navigate = useNavigate();
  const { roomId: urlRoomId } = useParams();
  const [board, setBoard] = useState(Array(9).fill(null));
  const [turn, setTurn] = useState("X");
  const [winner, setWinner] = useState(null);
  const [startTime] = useState(Date.now());
  const [playerRole, setPlayerRole] = useState(null);
  // eslint-disable-next-line no-unused-vars
  const [roomData, setRoomData] = useState(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [roomId] = useState(urlRoomId || "LOBBY_1");
  const [copied, setCopied] = useState(false);

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const copyInviteLink = () => {
    const link = `${window.location.origin}/tictactoe/${roomId}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const checkWinner = (b) => {
    const lines = [
      [0,1,2],[3,4,5],[6,7,8], // rows
      [0,3,6],[1,4,7],[2,5,8], // cols
      [0,4,8],[2,4,6]          // diagonals
    ];
    for (let [a,b1,c] of lines) {
      if (b[a] && b[a] === b[b1] && b[a] === b[c]) {
        return b[a];
      }
    }
    if (b.every(cell => cell !== null)) return "Draw";
    return null;
  };

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    
    socket.emit("joinRoom", { roomId, username: user.username, userId: user._id });

    socket.on("playerRole", (role) => {
      setPlayerRole(role);
    });

    socket.on("roomUpdate", (data) => {
      setRoomData(data);
    });

    socket.on("gameReady", ({ players }) => {
      setRoomData({ players });
      setGameStarted(true);
    });

    socket.on("opponentMove", ({ board, turn }) => {
      setBoard(board);
      setTurn(turn);
      const win = checkWinner(board);
      if (win) setWinner(win);
    });

    socket.on("opponentLeft", () => {
      alert("Opponent left the game!");
      navigate("/");
    });

    return () => {
      document.body.style.overflow = 'unset';
      socket.off("playerRole");
      socket.off("roomUpdate");
      socket.off("gameReady");
      socket.off("opponentMove");
      socket.off("opponentLeft");
    };
    // eslint-disable-next-line
  }, [roomId]);

  const handleClick = async (i) => {
    if (!gameStarted || board[i] || winner || turn !== playerRole) return;
    
    const newBoard = [...board];
    newBoard[i] = turn;
    const nextTurn = turn === "X" ? "O" : "X";
    setBoard(newBoard);
    setTurn(nextTurn);

    socket.emit("move", { roomId, board: newBoard, turn: nextTurn });

    const win = checkWinner(newBoard);
    if (win) {
      setWinner(win);
      if (win !== "Draw") {
        saveResult(win);
      }
    }
  };

  const saveResult = async (win) => {
    const duration = Math.floor((Date.now() - startTime) / 1000);
    try {
      const winnerPlayer = roomData?.players?.find(p => p.role === win);
      await api.post("/game/result", {
        gameType: "tictactoe",
        players: roomData?.players?.map(p => p.userId),
        winnerId: winnerPlayer ? winnerPlayer.userId : null,
        duration: duration,
        metadata: { finalBoard: board }
      });
    } catch (err) {
      console.error("Error saving result:", err);
    }
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setTurn("X");
    setWinner(null);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <Navbar />
      <div className="flex-grow flex flex-col items-center justify-center p-6">
        <div className="card max-w-md w-full text-center">
          <h2 className="text-3xl font-black mb-2 text-blue-700 uppercase tracking-tighter italic">Tic Tac Toe</h2>
          <p className="text-gray-400 text-sm mb-2 uppercase font-bold tracking-widest">Multiplayer Room: {roomId}</p>
          
          <button 
            onClick={copyInviteLink}
            className={`mb-4 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${copied ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'}`}
          >
            {copied ? 'Link Copied! ✅' : '🔗 Copy Invite Link'}
          </button>

          <div className="mb-6">
            {!gameStarted ? (
              <span className="badge badge-yellow animate-pulse">Waiting for Opponent...</span>
            ) : (
              <span className="badge badge-green">Game Live</span>
            )}
            <div className="mt-2 text-xs font-bold text-gray-500">
              YOU ARE PLAYING AS: <span className={playerRole === 'X' ? 'text-blue-600' : 'text-red-600'}>{playerRole || 'CONNECTING...'}</span>
            </div>
          </div>
          
          <div className="flex justify-between items-center mb-8 px-4">
            <div className={`flex flex-col items-center transition-all ${turn === 'X' ? 'scale-110' : 'opacity-40'}`}>
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-2xl font-black text-blue-600 border-2 border-blue-600">X</div>
              <span className="mt-1 text-[10px] font-black text-blue-600 uppercase">
                {roomData?.players?.find(p => p.role === 'X')?.username || 'Player 1'}
              </span>
            </div>
            <div className="h-0.5 flex-grow bg-gray-100 mx-4"></div>
            <div className={`flex flex-col items-center transition-all ${turn === 'O' ? 'scale-110' : 'opacity-40'}`}>
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-2xl font-black text-red-600 border-2 border-red-600">O</div>
              <span className="mt-1 text-[10px] font-black text-red-600 uppercase">
                {roomData?.players?.find(p => p.role === 'O')?.username || 'Player 2'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 bg-gray-200 p-3 rounded-2xl shadow-inner">
            {board.map((cell, i) => (
              <button
                key={i}
                onClick={() => handleClick(i)}
                className={`w-24 h-24 flex items-center justify-center rounded-xl text-4xl font-black transition-all transform hover:scale-105 active:scale-95 bg-white shadow-sm border-b-4 border-gray-100
                  ${!cell && !winner ? 'hover:bg-blue-50 cursor-pointer' : 'cursor-default'}
                  ${cell === 'X' ? 'text-blue-600' : 'text-red-600'}
                `}
              >
                {cell}
              </button>
            ))}
          </div>

          <div className="mt-8">
            {winner ? (
              <div className="animate-bounce">
                <p className={`text-2xl font-black ${winner === 'Draw' ? 'text-gray-600' : 'text-green-600'}`}>
                  {winner === 'Draw' ? "IT'S A DRAW! 🤝" : `WINNER: PLAYER ${winner} 🏆`}
                </p>
                <button className="btn btn-purple mt-4 w-full" onClick={resetGame}>
                  Play Again
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 text-gray-500 font-bold uppercase tracking-widest">
                {!gameStarted ? (
                  <div className="flex items-center gap-2">
                    <span className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full"></span>
                    Searching for opponent...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className={`animate-pulse w-2 h-2 rounded-full ${turn === playerRole ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                    {turn === playerRole ? "YOUR TURN!" : "WAITING FOR OPPONENT..."}
                  </div>
                )}
              </div>
            )}
          </div>

          <button 
            className="mt-6 text-sm font-bold text-gray-400 hover:text-red-500 transition-colors uppercase tracking-widest"
            onClick={() => navigate("/")}
          >
            ← Leave Game
          </button>
        </div>
      </div>
    </div>
  );
}
