import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import PongPage from "./pages/PongPage";
import ConnectFourLocal from "./components/ConnectFourLocal";
import GameBoard from "./components/GameBoard";
import SnakeGame from "./components/SnakeGame";
import BigDataDashboard from "./components/BigDataDashboard";
import { MatchProvider } from "./context/MatchContext";

export default function App() {
  return (
    <MatchProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/pong" element={<PongPage />} />
          <Route path="/connectfour" element={<ConnectFourLocal />} />
          <Route path="/tictactoe" element={<GameBoard />} />
          <Route path="/tictactoe/:roomId" element={<GameBoard />} />
          <Route path="/snake" element={<SnakeGame />} />
          <Route path="/analytics" element={<BigDataDashboard />} />
        </Routes>
      </Router>
    </MatchProvider>
  );
}