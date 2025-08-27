// src/hooks/useGameState.js
import { useState, useCallback } from 'react';

export const useGameState = () => {
  const [currentHole, setCurrentHole] = useState(0);
  const [strokes, setStrokes] = useState([0, 0, 0]);
  const [totalStrokes, setTotalStrokes] = useState(0);
  const [gameComplete, setGameComplete] = useState(false);

  const holes = [
    { 
      name: "Easy Start",
      position: [0, 0, 10], 
      par: 3, 
      startPosition: [0, 0.1, -2],
      description: "A gentle introduction with basic obstacles",
      obstacles: [
        { position: [1.5, 0.5, 5], size: [1.2, 1, 0.8], color: "#8B4513", type: "box" },
        { position: [-1.8, 0.5, 7], size: [0.8, 1.2, 1], color: "#A0522D", type: "box" },
        // Water hazard simulation
        { position: [0, 0.1, 3], size: [3, 0.2, 1], color: "#4682B4", type: "box" }
      ]
    },
    { 
      name: "The Dogleg",
      position: [8, 0, -2], 
      par: 4,
      startPosition: [0, 0.1, -2],
      description: "A challenging dogleg right with multiple hazards",
      obstacles: [
        // Dogleg bend obstacles
        { position: [4, 0.5, 1], size: [0.8, 1, 3], color: "#8B4513", type: "box" },
        { position: [6, 0.5, -4], size: [1.5, 1, 0.8], color: "#654321", type: "box" },
        { position: [3, 0.5, -1], size: [2, 1, 0.6], color: "#A0522D", type: "box" },
        // Strategic placement trees
        { position: [2, 1, 2], size: [1], color: "#228B22", type: "sphere" },
        { position: [7, 1, 0], size: [1.2], color: "#2F4F2F", type: "sphere" }
      ]
    },
    { 
      name: "Island Green",
      position: [-8, 0, -6], 
      par: 3,
      startPosition: [0, 0.1, -2],
      description: "Precision shot over water to island green",
      obstacles: [
        // Water hazards around the green
        { position: [-6, 0.1, -4], size: [4, 0.2, 2], color: "#1E90FF", type: "box" },
        { position: [-10, 0.1, -6], size: [2, 0.2, 4], color: "#4682B4", type: "box" },
        { position: [-8, 0.1, -8], size: [3, 0.2, 1.5], color: "#6495ED", type: "box" },
        // Strategic bunkers
        { position: [-4, 0.2, -3], size: [1.5, 0.4, 1.5], color: "#F4A460", type: "cylinder" },
        { position: [-5, 0.5, -8], size: [1, 1, 2], color: "#8B4513", type: "box" }
      ]
    }
  ];

  const addStroke = useCallback(() => {
    const newStrokes = [...strokes];
    newStrokes[currentHole]++;
    setStrokes(newStrokes);
    setTotalStrokes(prev => prev + 1);
  }, [currentHole, strokes]);

  const completeHole = useCallback(() => {
    if (currentHole < holes.length - 1) {
      setCurrentHole(prev => prev + 1);
      return holes[currentHole + 1].startPosition;
    } else {
      setGameComplete(true);
      return null;
    }
  }, [currentHole, holes.length]);

  const resetGame = useCallback(() => {
    setCurrentHole(0);
    setStrokes([0, 0, 0]);
    setTotalStrokes(0);
    setGameComplete(false);
    return holes[0].startPosition;
  }, []);

  const getCurrentHole = () => holes[currentHole];
  const getCurrentPar = () => holes[currentHole].par;
  const getCurrentStrokes = () => strokes[currentHole];
  const getHoleName = () => holes[currentHole].name;
  const getHoleDescription = () => holes[currentHole].description;

  // Golf scoring terms
  const getScoreDescription = (strokes, par) => {
    const diff = strokes - par;
    if (diff <= -2) return "Eagle! 🦅";
    if (diff === -1) return "Birdie! 🐦";
    if (diff === 0) return "Par 👌";
    if (diff === 1) return "Bogey 😐";
    if (diff === 2) return "Double Bogey 😬";
    return "Triple+ Bogey 😱";
  };

  return {
    currentHole,
    strokes,
    totalStrokes,
    gameComplete,
    holes,
    addStroke,
    completeHole,
    resetGame,
    getCurrentHole,
    getCurrentPar,
    getCurrentStrokes,
    getHoleName,
    getHoleDescription,
    getScoreDescription
  };
};