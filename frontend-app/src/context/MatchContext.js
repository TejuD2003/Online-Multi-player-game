// src/context/MatchContext.js
import { createContext, useState } from "react";

export const MatchContext = createContext();

export function MatchProvider({ children }) {
  const [matches, setMatches] = useState([]);

  const handleGameEnd = (result) => {
    setMatches((prev) => [...prev, result]);
  };

  return (
    <MatchContext.Provider value={{ matches, handleGameEnd }}>
      {children}
    </MatchContext.Provider>
  );
}