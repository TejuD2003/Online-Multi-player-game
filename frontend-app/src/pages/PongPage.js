// src/pages/PongPage.js
import PongLocal from "../components/PongLocal";
import { useNavigate } from "react-router-dom";

export default function PongPage({ onGameEnd }) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
      <PongLocal onGameEnd={onGameEnd} />
      <button className="btn mt-4" onClick={() => navigate("/")}>
        Back to Dashboard
      </button>
    </div>
  );
}