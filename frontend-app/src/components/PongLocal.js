import { useEffect, useRef, useState, useContext } from "react";
import Navbar from "./Navbar";
import api from "../api/axios";
import { MatchContext } from "../context/MatchContext";

export default function PongLocal() {
  const { handleGameEnd } = useContext(MatchContext);
  const canvasRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState(null);
  const [player1, setPlayer1] = useState(localStorage.getItem('username') || "Player 1");
  const [player2, setPlayer2] = useState("Player 2");
  const [startTime, setStartTime] = useState(null);

  const WIDTH = 600, HEIGHT = 400;
  const paddleHeight = 80, paddleWidth = 12;
  const ballSize = 10;
  const speed = 6;

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  useEffect(() => {
    if (!started || countdown > 0 || gameOver) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    let leftY = HEIGHT / 2 - paddleHeight / 2;
    let rightY = HEIGHT / 2 - paddleHeight / 2;
    let ballX = WIDTH / 2, ballY = HEIGHT / 2;
    let ballVX = speed, ballVY = speed;
    let leftScore = 0, rightScore = 0;

    const draw = () => {
      // Clear with dark theme
      ctx.fillStyle = "#111827";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      // Center Line
      ctx.strokeStyle = "rgba(255,255,255,0.1)";
      ctx.setLineDash([10, 10]);
      ctx.beginPath();
      ctx.moveTo(WIDTH / 2, 0);
      ctx.lineTo(WIDTH / 2, HEIGHT);
      ctx.stroke();

      // Paddles with Glow
      ctx.shadowBlur = 15;
      ctx.fillStyle = "#3b82f6"; // Blue
      ctx.shadowColor = "#3b82f6";
      ctx.fillRect(0, leftY, paddleWidth, paddleHeight);

      ctx.fillStyle = "#ef4444"; // Red
      ctx.shadowColor = "#ef4444";
      ctx.fillRect(WIDTH - paddleWidth, rightY, paddleWidth, paddleHeight);

      // Ball
      ctx.fillStyle = "white";
      ctx.shadowBlur = 10;
      ctx.shadowColor = "white";
      ctx.beginPath();
      ctx.arc(ballX + ballSize/2, ballY + ballSize/2, ballSize/2, 0, Math.PI * 2);
      ctx.fill();

      // Scores
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.font = "bold 40px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(leftScore, WIDTH / 4, 60);
      ctx.fillText(rightScore, (WIDTH * 3) / 4, 60);
    };

    const update = () => {
      ballX += ballVX;
      ballY += ballVY;

      if (ballY <= 0 || ballY + ballSize >= HEIGHT) ballVY *= -1.05; // speed up slightly

      if (ballX <= paddleWidth && ballY + ballSize >= leftY && ballY <= leftY + paddleHeight) {
        ballVX *= -1.1; // speed up on hit
        ballX = paddleWidth + 1;
      }

      if (ballX + ballSize >= WIDTH - paddleWidth && ballY + ballSize >= rightY && ballY <= rightY + paddleHeight) {
        ballVX *= -1.1;
        ballX = WIDTH - paddleWidth - ballSize - 1;
      }

      if (ballX < 0) {
        rightScore++;
        resetBall(1);
      } else if (ballX > WIDTH) {
        leftScore++;
        resetBall(-1);
      }

      if (leftScore >= 5 || rightScore >= 5) {
        setGameOver(true);
        const winName = leftScore > rightScore ? player1 : player2;
        setWinner(winName);
        
        // Record result
        const duration = Math.floor((Date.now() - startTime) / 1000);
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        
        api.post('/game/result', {
          gameType: 'pong',
          players: [user.id || user._id || "anonymous"],
          winnerId: leftScore > rightScore ? (user.id || user._id) : null,
          duration: duration,
          metadata: { score: `${leftScore}-${rightScore}`, opponent: player2 }
        }, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
        }).catch(err => console.error("Result save failed", err));

        if (handleGameEnd) {
          handleGameEnd({ player1, player2, winner: winName, gameType: 'pong' });
        }
        return;
      }

      draw();
    };

    const resetBall = (dir) => {
      ballX = WIDTH / 2;
      ballY = HEIGHT / 2;
      ballVX = speed * dir;
      ballVY = speed * (Math.random() > 0.5 ? 1 : -1);
    };

    const handleKey = (e) => {
      if (["w", "s", "ArrowUp", "ArrowDown"].includes(e.key)) {
        e.preventDefault();
      }
      switch (e.key) {
        case "w": leftY = Math.max(0, leftY - 30); break;
        case "s": leftY = Math.min(HEIGHT - paddleHeight, leftY + 30); break;
        case "ArrowUp": rightY = Math.max(0, rightY - 30); break;
        case "ArrowDown": rightY = Math.min(HEIGHT - paddleHeight, rightY + 30); break;
        default: break;
      }
    };

    window.addEventListener("keydown", handleKey);
    const interval = setInterval(update, 1000/60); // 60fps

    return () => {
      window.removeEventListener("keydown", handleKey);
      clearInterval(interval);
    };
  }, [started, countdown, player1, player2, handleGameEnd, gameOver, startTime]);

  const startGame = () => {
    if (!player1 || !player2) {
      alert("Enter both player names!");
      return;
    }
    setCountdown(3);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setStarted(true);
          setStartTime(Date.now());
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const restartGame = () => {
    setGameOver(false);
    setWinner(null);
    setStarted(false);
    setCountdown(0);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <Navbar />
      <div className="flex-grow flex flex-col items-center justify-center p-6">
        <div className="card max-w-2xl w-full text-center">
          <h2 className="text-3xl font-black mb-1 text-gray-800 uppercase italic tracking-tighter">Retro Pong</h2>
          <p className="text-gray-400 font-bold text-xs tracking-widest mb-8 uppercase">Local 1v1 Battle</p>

          {!started && countdown === 0 ? (
            <div className="space-y-4 max-w-sm mx-auto bg-gray-50 p-6 rounded-2xl border-2 border-dashed border-gray-200">
              <div>
                <label className="text-xs font-bold text-blue-600 uppercase block mb-1 text-left">Blue Player (W/S)</label>
                <input
                  type="text"
                  placeholder="Player 1"
                  className="input"
                  value={player1}
                  onChange={(e) => setPlayer1(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs font-bold text-red-600 uppercase block mb-1 text-left">Red Player (↑/↓)</label>
                <input
                  type="text"
                  placeholder="Player 2"
                  className="input"
                  value={player2}
                  onChange={(e) => setPlayer2(e.target.value)}
                />
              </div>
              <button className="btn btn-purple w-full mt-4" onClick={startGame}>Initialize Match</button>
            </div>
          ) : countdown > 0 ? (
            <div className="py-20">
              <span className="text-8xl font-black text-blue-600 animate-ping">{countdown}</span>
              <p className="text-gray-400 uppercase font-bold tracking-widest mt-8">Prepare to paddle</p>
            </div>
          ) : (
            <>
              <div className="relative inline-block bg-gray-900 p-2 rounded-lg shadow-2xl overflow-hidden group">
                <canvas ref={canvasRef} width={600} height={400} className="rounded-sm block" />
                {gameOver && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-80 backdrop-blur-sm">
                    <h3 className="text-5xl font-black text-white italic mb-2">GAME OVER</h3>
                    <p className="text-2xl font-bold text-green-400 mb-8 uppercase tracking-widest">{winner} Wins! 🏆</p>
                    <button className="btn bg-white text-gray-900 hover:bg-gray-200 px-12" onClick={restartGame}>Revenge?</button>
                  </div>
                )}
              </div>
              <div className="mt-6 flex justify-between text-xs font-bold text-gray-400 uppercase tracking-widest px-4">
                 <div className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
                    {player1} (W/S)
                 </div>
                 <div className="flex items-center gap-2">
                    {player2} (↑/↓)
                    <span className="w-3 h-3 bg-red-500 rounded-full"></span>
                 </div>
              </div>
            </>
          )}

          <button 
            className="mt-10 text-sm font-bold text-gray-400 hover:text-red-500 transition-colors uppercase tracking-widest block mx-auto"
            onClick={() => window.location.href = "/"}
          >
            ← Leave Arena
          </button>
        </div>
      </div>
    </div>
  );
}
