// src/components/PowerMeter.js
import React, { useState, useEffect, useRef } from 'react';

const PowerMeter = ({ isActive, onPowerSelect, onCancel }) => {
  const [power, setPower] = useState(0);
  const [direction, setDirection] = useState(0);
  const [swingPhase, setSwingPhase] = useState('backswing'); // backswing, downswing
  const animationRef = useRef();

  useEffect(() => {
    if (!isActive) {
      setPower(0);
      setDirection(0);
      setSwingPhase('backswing');
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      return;
    }

    let currentPower = 0;
    let swingSpeed = 1.5; // Realistic swing speed
    let phase = 'backswing';

    const animate = () => {
      if (phase === 'backswing') {
        currentPower += swingSpeed;
        if (currentPower >= 100) {
          currentPower = 100;
          phase = 'downswing';
          setSwingPhase('downswing');
        }
      } else {
        currentPower -= swingSpeed * 1.2; // Slightly faster downswing
        if (currentPower <= 0) {
          currentPower = 0;
          phase = 'backswing';
          setSwingPhase('backswing');
        }
      }
      
      setPower(Math.round(currentPower));
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isActive]);

  if (!isActive) return null;

  const getPowerColor = (power) => {
    if (power < 25) return '#00ff00'; // Green - chip shot
    if (power < 50) return '#7fff00'; // Light green - approach
    if (power < 75) return '#ffff00'; // Yellow - full swing
    if (power < 90) return '#ff8c00'; // Orange - hard swing
    return '#ff0000'; // Red - maximum power
  };

  const getPowerText = (power) => {
    if (power < 25) return 'Chip Shot';
    if (power < 50) return 'Approach Shot';
    if (power < 75) return 'Full Swing';
    if (power < 90) return 'Hard Swing';
    return 'Maximum Power!';
  };

  const getSwingAdvice = (power) => {
    if (power < 25) return 'Perfect for short, precise shots';
    if (power < 50) return 'Good for medium distance control';
    if (power < 75) return 'Standard golf swing power';
    if (power < 90) return 'High power - less control';
    return 'Maximum distance - very hard to control!';
  };

  return (
    <div style={{
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      zIndex: 200,
      backgroundColor: 'rgba(20, 50, 20, 0.95)',
      padding: '40px',
      borderRadius: '20px',
      textAlign: 'center',
      color: 'white',
      fontFamily: 'Arial, sans-serif',
      minWidth: '400px',
      border: '3px solid #4CAF50',
      boxShadow: '0 0 30px rgba(0,0,0,0.8)'
    }}>
      <h2 style={{ 
        margin: '0 0 25px 0',
        color: '#4CAF50',
        textShadow: '2px 2px 4px rgba(0,0,0,0.8)'
      }}>
        🏌️ Golf Shot Setup
      </h2>
      
      {/* Direction Control */}
      <div style={{ marginBottom: '35px' }}>
        <div style={{ 
          marginBottom: '15px',
          fontSize: '18px',
          fontWeight: 'bold'
        }}>
          Shot Direction: {direction}°
        </div>
        
        <div style={{ position: 'relative' }}>
          <input
            type="range"
            min="-90"
            max="90"
            value={direction}
            onChange={(e) => setDirection(parseInt(e.target.value))}
            style={{
              width: '100%',
              height: '8px',
              borderRadius: '4px',
              background: 'linear-gradient(to right, #ff6b6b, #4ecdc4, #45b7d1)',
              outline: 'none',
              cursor: 'pointer',
              appearance: 'none'
            }}
          />
          
          {/* Direction indicator */}
          <div style={{
            position: 'absolute',
            top: '-40px',
            left: `${((direction + 90) / 180) * 100}%`,
            transform: 'translateX(-50%)',
            fontSize: '24px'
          }}>
            🏌️
          </div>
        </div>
        
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          fontSize: '14px',
          marginTop: '10px',
          color: '#ccc'
        }}>
          <span>← Hook</span>
          <span>Straight ↑</span>
          <span>Slice →</span>
        </div>
      </div>

      {/* Swing Power Meter */}
      <div style={{ marginBottom: '35px' }}>
        <div style={{ 
          marginBottom: '15px',
          fontSize: '20px',
          fontWeight: 'bold',
          color: getPowerColor(power)
        }}>
          {getPowerText(power)} ({power}%)
        </div>
        
        {/* Golf club swing visualization */}
        <div style={{
          position: 'relative',
          margin: '20px auto',
          width: '200px',
          height: '80px'
        }}>
          {/* Golf club representation */}
          <div style={{
            position: 'absolute',
            bottom: '10px',
            left: '50%',
            transform: `translateX(-50%) rotate(${swingPhase === 'backswing' ? -45 + (power * 0.9) : 45 - (power * 0.9)}deg)`,
            transformOrigin: 'bottom center',
            width: '4px',
            height: '60px',
            backgroundColor: '#8B4513',
            borderRadius: '2px',
            transition: 'none'
          }}>
            <div style={{
              position: 'absolute',
              top: '0',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '12px',
              height: '8px',
              backgroundColor: '#C0C0C0',
              borderRadius: '2px'
            }} />
          </div>
          
          {/* Swing phase indicator */}
          <div style={{
            position: 'absolute',
            top: '0',
            left: '50%',
            transform: 'translateX(-50%)',
            fontSize: '12px',
            color: swingPhase === 'backswing' ? '#ffff00' : '#ff6600',
            fontWeight: 'bold'
          }}>
            {swingPhase === 'backswing' ? '↗ Backswing' : '↘ Downswing'}
          </div>
        </div>
        
        {/* Visual Power Meter */}
        <div style={{
          width: '100%',
          height: '20px',
          backgroundColor: '#333',
          borderRadius: '10px',
          overflow: 'hidden',
          border: '2px solid #666',
          position: 'relative'
        }}>
          <div style={{
            width: `${power}%`,
            height: '100%',
            background: `linear-gradient(to right, ${getPowerColor(power)}, ${getPowerColor(Math.min(100, power + 20))})`,
            borderRadius: '8px',
            transition: 'none',
            boxShadow: power > 80 ? '0 0 10px rgba(255,0,0,0.5)' : 'none'
          }} />
          
          {/* Sweet spot indicator */}
          <div style={{
            position: 'absolute',
            left: '60%',
            top: '0',
            width: '20%',
            height: '100%',
            backgroundColor: 'rgba(255,255,255,0.2)',
            borderRadius: '8px'
          }} />
        </div>
        
        <div style={{ 
          fontSize: '14px', 
          marginTop: '15px',
          color: '#bbb',
          fontStyle: 'italic'
        }}>
          {getSwingAdvice(power)}
        </div>
      </div>

      {/* Control Buttons */}
      <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
        <button
          onClick={() => onPowerSelect(power / 100, direction)}
          style={{
            padding: '15px 35px',
            fontSize: '20px',
            backgroundColor: getPowerColor(power),
            color: power > 50 ? 'black' : 'white',
            border: 'none',
            borderRadius: '12px',
            cursor: 'pointer',
            fontWeight: 'bold',
            textShadow: power > 50 ? 'none' : '1px 1px 2px rgba(0,0,0,0.8)',
            boxShadow: '0 4px 8px rgba(0,0,0,0.3)',
            transform: 'scale(1)',
            transition: 'transform 0.1s'
          }}
          onMouseDown={(e) => e.target.style.transform = 'scale(0.95)'}
          onMouseUp={(e) => e.target.style.transform = 'scale(1)'}
          onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
        >
          🏌️ SWING! 
        </button>
        
        <button
          onClick={onCancel}
          style={{
            padding: '15px 35px',
            fontSize: '18px',
            backgroundColor: '#666',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            cursor: 'pointer',
            fontWeight: 'bold',
            boxShadow: '0 4px 8px rgba(0,0,0,0.3)'
          }}
        >
          Cancel
        </button>
      </div>
      
      <div style={{
        marginTop: '25px',
        fontSize: '13px',
        color: '#999',
        lineHeight: '1.4'
      }}>
        💡 <strong>Pro Tip:</strong> The white area on the power meter is the "sweet spot" - 
        aim for 60-80% power for the best balance of distance and control!
      </div>
    </div>
  );
};

export default PowerMeter;