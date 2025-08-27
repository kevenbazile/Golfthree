// src/components/UI.js
import React from 'react';

const UI = ({ 
  gameState, 
  onReset, 
  isMoving, 
  isAiming 
}) => {
  const { 
    currentHole, 
    getCurrentStrokes, 
    getCurrentPar, 
    totalStrokes, 
    gameComplete 
  } = gameState;

  const styles = {
    overlay: {
      position: 'absolute',
      top: 20,
      left: 20,
      zIndex: 100,
      color: 'white',
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
      backgroundColor: 'rgba(0,0,0,0.3)',
      padding: '15px',
      borderRadius: '10px'
    },
    controls: {
      position: 'absolute',
      bottom: 20,
      left: 20,
      zIndex: 100,
      display: 'flex',
      gap: '15px'
    },
    button: {
      padding: '12px 24px',
      fontSize: '16px',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontWeight: 'bold',
      transition: 'all 0.2s'
    },
    resetButton: {
      backgroundColor: '#4CAF50'
    },
    instructions: {
      position: 'absolute',
      bottom: 20,
      right: 20,
      zIndex: 100,
      color: 'white',
      textAlign: 'right',
      fontSize: '14px',
      textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
      backgroundColor: 'rgba(0,0,0,0.3)',
      padding: '15px',
      borderRadius: '8px',
      maxWidth: '250px'
    },
    gameComplete: {
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      zIndex: 200,
      backgroundColor: 'rgba(0,0,0,0.9)',
      color: 'white',
      padding: '40px',
      borderRadius: '20px',
      textAlign: 'center',
      fontSize: '24px',
      border: '3px solid gold'
    }
  };

  const calculateTotalPar = () => {
    return gameState.holes.reduce((total, hole) => total + hole.par, 0);
  };

  const getScoreColor = () => {
    const totalPar = calculateTotalPar();
    if (totalStrokes <= totalPar) return '#4CAF50'; // Green - under/at par
    if (totalStrokes <= totalPar + 3) return '#FF9800'; // Orange - slightly over
    return '#f44336'; // Red - way over par
  };

  return (
    <>
      {/* Score Display */}
      <div style={styles.overlay}>
        <div style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '8px' }}>
          🏌️ Golf Game
        </div>
        <div>Hole: {currentHole + 1}/3</div>
        <div>Par: {getCurrentPar()}</div>
        <div>This Hole: {getCurrentStrokes()} strokes</div>
        <div style={{ color: getScoreColor(), fontWeight: 'bold' }}>
          Total: {totalStrokes} strokes
        </div>
        {isAiming && (
          <div style={{color: '#ffff00', marginTop: '8px', fontWeight: 'bold'}}>
            🎯 Aiming...
          </div>
        )}
        {isMoving && (
          <div style={{color: '#00bcd4', marginTop: '8px', fontWeight: 'bold'}}>
            ⚡ Ball rolling...
          </div>
        )}
      </div>

      {/* Control Buttons */}
      <div style={styles.controls}>
        <button 
          onClick={onReset} 
          style={{...styles.button, ...styles.resetButton}}
        >
          🔄 Reset Game
        </button>
      </div>

      {/* Instructions */}
      {!isMoving && !isAiming && (
        <div style={styles.instructions}>
          <div style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '10px' }}>
            🎮 How to Play
          </div>
          <div>• Click and drag from ball to aim</div>
          <div>• Drag away from target direction</div>
          <div>• Longer drag = more power</div>
          <div>• Yellow line shows shot direction</div>
          <div>• Right-click + drag to move camera</div>
          <div>• Scroll wheel to zoom</div>
          <div style={{ marginTop: '10px', fontStyle: 'italic', fontSize: '12px' }}>
            Goal: Get the ball in the hole!
          </div>
        </div>
      )}

      {/* Game Complete Modal */}
      {gameComplete && (
        <div style={styles.gameComplete}>
          <div style={{ fontSize: '32px', marginBottom: '15px' }}>
            🏆 Congratulations! 🏆
          </div>
          <div style={{ fontSize: '28px', marginBottom: '20px' }}>
            Game Complete!
          </div>
          <div style={{ fontSize: '20px', marginBottom: '15px' }}>
            Final Score: <span style={{ color: getScoreColor() }}>{totalStrokes} strokes</span>
          </div>
          <div style={{ fontSize: '16px', marginBottom: '25px', color: '#ccc' }}>
            Total Par: {calculateTotalPar()} | 
            {totalStrokes <= calculateTotalPar() ? ' 🎉 Great job!' : 
             totalStrokes <= calculateTotalPar() + 3 ? ' 👍 Not bad!' : ' 💪 Keep practicing!'}
          </div>
          <button 
            onClick={onReset} 
            style={{
              ...styles.button,
              backgroundColor: '#4CAF50',
              fontSize: '20px',
              padding: '15px 30px'
            }}
          >
            🎮 Play Again
          </button>
        </div>
      )}
    </>
  );
};

export default UI;