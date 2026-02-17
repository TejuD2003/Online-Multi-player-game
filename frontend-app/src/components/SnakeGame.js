import React, { useState, useEffect, useRef, useContext } from 'react';
import Navbar from './Navbar';
import axios from '../api/axios';
import { MatchContext } from '../context/MatchContext';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [[10, 10], [10, 11], [10, 12]];
const INITIAL_DIRECTION = [0, -1];
const SPEED = 120;

export default function SnakeGame() {
  const { handleGameEnd } = useContext(MatchContext);

  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState([5, 5]);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(
    localStorage.getItem('snakeHighScore') || 0
  );
  const [startTime, setStartTime] = useState(null);

  const gameLoopRef = useRef();

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  /* =========================
     KEYBOARD CONTROLS
  ========================= */
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!gameStarted) return;

      // Prevent scrolling for game controls
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
      }

      switch (e.key) {
        case 'ArrowUp':
          if (direction[1] !== 1) setDirection([0, -1]);
          break;
        case 'ArrowDown':
          if (direction[1] !== -1) setDirection([0, 1]);
          break;
        case 'ArrowLeft':
          if (direction[0] !== 1) setDirection([-1, 0]);
          break;
        case 'ArrowRight':
          if (direction[0] !== -1) setDirection([1, 0]);
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, gameStarted]);

  /* =========================
     GAME LOOP
  ========================= */
  useEffect(() => {
    if (gameOver || !gameStarted) return;

    gameLoopRef.current = setInterval(moveSnake, SPEED);
    return () => clearInterval(gameLoopRef.current);
    // eslint-disable-next-line
  }, [snake, direction, gameOver, gameStarted]);

  /* =========================
     START GAME
  ========================= */
  const startGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setGameStarted(true);
    setStartTime(Date.now());
  };

  /* =========================
     MOVE SNAKE
  ========================= */
  const moveSnake = () => {
    const newHead = [
      snake[0][0] + direction[0],
      snake[0][1] + direction[1],
    ];

    // Wall or self collision
    if (
      newHead[0] < 0 ||
      newHead[0] >= GRID_SIZE ||
      newHead[1] < 0 ||
      newHead[1] >= GRID_SIZE ||
      snake.some(
        (segment) =>
          segment[0] === newHead[0] && segment[1] === newHead[1]
      )
    ) {
      handleGameOver();
      return;
    }

    const newSnake = [newHead, ...snake];

    // Eat food
    if (newHead[0] === food[0] && newHead[1] === food[1]) {
      const newScore = score + 10;
      setScore(newScore);

      if (newScore > highScore) {
        setHighScore(newScore);
        localStorage.setItem('snakeHighScore', newScore);
      }

      generateFood(newSnake);
    } else {
      newSnake.pop();
    }

    setSnake(newSnake);
  };

  /* =========================
     GENERATE FOOD
  ========================= */
  const generateFood = (currentSnake) => {
    let newFood;
    let isColliding = true;

    while (isColliding) {
      newFood = [
        Math.floor(Math.random() * GRID_SIZE),
        Math.floor(Math.random() * GRID_SIZE),
      ];

      isColliding = false;
      for (let i = 0; i < currentSnake.length; i++) {
        if (currentSnake[i][0] === newFood[0] && currentSnake[i][1] === newFood[1]) {
          isColliding = true;
          break;
        }
      }
    }

    setFood(newFood);
  };

  /* =========================
     GAME OVER
  ========================= */
  const handleGameOver = async () => {
    setGameOver(true);
    setGameStarted(false);
    clearInterval(gameLoopRef.current);

    const duration = Math.floor((Date.now() - startTime) / 1000);
    const userStr = localStorage.getItem('user');
    const username = localStorage.getItem('username') || 'Player';

    if (userStr) {
      try {
        const user = JSON.parse(userStr);

        await axios.post(
          '/game/result',
          {
            gameType: 'snake',
            players: [user.id || user._id],
            winnerId: user.id || user._id,
            duration,
            metadata: {
              score,
              finalLength: snake.length,
            },
          },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`,
            },
          }
        );

        handleGameEnd &&
          handleGameEnd({
            player1: username,
            player2: 'Self',
            winner: username,
            gameType: 'snake',
          });
      } catch (err) {
        console.error('Failed to record result', err);
      }
    }
  };

  /* =========================
     RENDER
  ========================= */
  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      <Navbar />

      <div className="flex-grow flex flex-col items-center justify-center p-4">
        <div className="mb-6 text-center">
          <h1 className="text-4xl font-black text-green-500 tracking-tighter uppercase italic">
            Snake Retro
          </h1>
          <p className="text-gray-500 font-bold text-xs tracking-widest mt-1">
            BIG DATA POWERED PIPELINE
          </p>
        </div>

        <div className="flex gap-8 mb-6">
          <div className="bg-gray-800 px-6 py-3 rounded-2xl border border-gray-700 shadow-xl">
            <span className="text-gray-500 text-[10px] font-black uppercase tracking-widest block mb-1">
              Score
            </span>
            <span className="text-3xl font-mono font-bold text-yellow-400">
              {score}
            </span>
          </div>

          <div className="bg-gray-800 px-6 py-3 rounded-2xl border border-gray-700 shadow-xl">
            <span className="text-gray-500 text-[10px] font-black uppercase tracking-widest block mb-1">
              Best
            </span>
            <span className="text-3xl font-mono font-bold text-green-400">
              {highScore}
            </span>
          </div>
        </div>

        {/* GAME BOARD */}
        <div
          className="relative bg-black border-[12px] border-gray-800 rounded-lg overflow-hidden box-content"
          style={{ width: 400, height: 400 }}
        >
          {/* GRID */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          />

          {/* SNAKE */}
          {snake.map((segment, i) => (
            <div
              key={i}
              className={`absolute transition-all duration-100 ${
                i === 0
                  ? 'bg-green-400 z-10 shadow-[0_0_15px_rgba(74,222,128,0.5)]'
                  : 'bg-green-600'
              }`}
              style={{
                left: segment[0] * 20 + 1,
                top: segment[1] * 20 + 1,
                width: 18,
                height: 18,
                borderRadius: i === 0 ? '4px' : '2px',
              }}
            />
          ))}

          {/* FOOD — FIXED */}
          <div
            className="absolute z-20 bg-red-500 rounded-full animate-pulse shadow-[0_0_20px_rgba(239,68,68,0.8)]"
            style={{
              left: food[0] * 20 + 1,
              top: food[1] * 20 + 1,
              width: 18,
              height: 18,
            }}
          />

          {/* START SCREEN */}
          {!gameStarted && !gameOver && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-md">
              <button
                onClick={startGame}
                className="px-12 py-4 bg-green-600 hover:bg-green-500 text-white font-black rounded-full transition-all transform hover:scale-110 shadow-2xl uppercase tracking-widest"
              >
                Start Mission
              </button>
              <p className="mt-6 text-gray-400 text-xs font-bold uppercase tracking-widest animate-pulse">
                Use Arrow Keys to Pilot
              </p>
            </div>
          )}

          {/* GAME OVER */}
          {gameOver && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-950/90 backdrop-blur-xl">
              <h2 className="text-6xl font-black italic tracking-tighter">
                WASTED
              </h2>
              <p className="text-xl font-mono text-red-200 mb-8 uppercase tracking-widest font-bold">
                Final Score: {score}
              </p>
              <button
                onClick={startGame}
                className="px-10 py-3 bg-white text-red-950 font-black rounded-full hover:scale-110 transition-all"
              >
                Try Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
