// src/hooks/usePhysics.js
import { useState, useRef } from 'react';
import { useFrame } from '@react-three/fiber';

export const usePhysics = (initialPosition, onPositionChange, obstacles = []) => {
  const [velocity, setVelocity] = useState([0, 0, 0]);
  const [isMoving, setIsMoving] = useState(false);
  const [rotation, setRotation] = useState([0, 0, 0]);
  const ballRef = useRef();
  
  // Physics constants - MUCH more realistic
  const friction = 0.992;
  const gravity = -0.015;
  const minSpeed = 0.005;
  const groundLevel = 0.1; // Ball radius, keeps ball ON the ground
  const ballRadius = 0.1;
  const bounciness = 0.2;

  useFrame((state, delta) => {
    if (!ballRef.current || !isMoving) return;

    let [vx, vy, vz] = velocity;
    
    // Get current position
    const currentPos = ballRef.current.position;
    let newX = currentPos.x;
    let newY = currentPos.y;
    let newZ = currentPos.z;

    // Apply gravity only if ball is above ground
    if (newY > groundLevel) {
      vy += gravity;
    }

    // Move the ball
    newX += vx;
    newZ += vz;
    newY += vy;

    // GROUND COLLISION - Keep ball ON the ground
    if (newY <= groundLevel) {
      newY = groundLevel; // Snap to ground level
      if (vy < 0) {
        vy = -vy * bounciness; // Bounce with energy loss
        if (Math.abs(vy) < 0.05) {
          vy = 0; // Stop small bounces
        }
      }
    }

    // Apply friction when on ground
    if (newY <= groundLevel + 0.01) {
      vx *= friction;
      vz *= friction;
    }

    // Boundary collisions
    const boundary = 14.5;
    if (newX > boundary || newX < -boundary) {
      vx = -vx * bounciness;
      newX = Math.max(-boundary, Math.min(boundary, newX));
    }
    if (newZ > boundary || newZ < -boundary) {
      vz = -vz * bounciness;
      newZ = Math.max(-boundary, Math.min(boundary, newZ));
    }

    // Check obstacle collisions
    obstacles.forEach(obstacle => {
      const [obstacleX, obstacleY, obstacleZ] = obstacle.position;
      const [width, height, depth] = obstacle.size;

      const ballLeft = newX - ballRadius;
      const ballRight = newX + ballRadius;
      const ballFront = newZ - ballRadius;
      const ballBack = newZ + ballRadius;

      const obstacleLeft = obstacleX - width / 2;
      const obstacleRight = obstacleX + width / 2;
      const obstacleFront = obstacleZ - depth / 2;
      const obstacleBack = obstacleZ + depth / 2;

      if (ballRight > obstacleLeft && ballLeft < obstacleRight &&
          ballBack > obstacleFront && ballFront < obstacleBack &&
          newY < obstacleY + height / 2) {
        
        // Simple collision response
        const centerX = (obstacleLeft + obstacleRight) / 2;
        const centerZ = (obstacleFront + obstacleBack) / 2;
        
        const deltaX = newX - centerX;
        const deltaZ = newZ - centerZ;
        
        if (Math.abs(deltaX) > Math.abs(deltaZ)) {
          // Hit side
          vx = -vx * bounciness;
          newX = deltaX > 0 ? obstacleRight + ballRadius : obstacleLeft - ballRadius;
        } else {
          // Hit front/back
          vz = -vz * bounciness;
          newZ = deltaZ > 0 ? obstacleBack + ballRadius : obstacleFront - ballRadius;
        }
      }
    });

    // Update rotation for rolling effect
    const speed = Math.sqrt(vx * vx + vz * vz);
    if (speed > 0.01) {
      const rotationSpeed = speed / ballRadius;
      setRotation(prev => [
        prev[0] - (vz * rotationSpeed * 0.5),
        prev[1],
        prev[2] + (vx * rotationSpeed * 0.5)
      ]);
    }

    // Apply rotation to ball
    ballRef.current.rotation.x = rotation[0];
    ballRef.current.rotation.y = rotation[1];
    ballRef.current.rotation.z = rotation[2];

    // Check if ball should stop
    const horizontalSpeed = Math.sqrt(vx * vx + vz * vz);
    if (horizontalSpeed < minSpeed && Math.abs(vy) < 0.02 && newY <= groundLevel + 0.01) {
      setIsMoving(false);
      setVelocity([0, 0, 0]);
      newY = groundLevel; // Ensure ball stays on ground
    } else {
      setVelocity([vx, vy, vz]);
    }

    // Update ball position
    ballRef.current.position.set(newX, newY, newZ);
    onPositionChange([newX, newY, newZ]);
  });

  const applyForce = (direction, power) => {
    const [dx, dz] = direction;
    
    // Apply force with slight upward component for realistic golf shot
    const horizontalForce = power * 0.15; // Reduced for better control
    const upwardForce = power * 0.08; // Small upward component
    
    setVelocity([
      dx * horizontalForce, 
      upwardForce, 
      dz * horizontalForce
    ]);
    setIsMoving(true);
  };

  const resetBall = (position) => {
    setVelocity([0, 0, 0]);
    setRotation([0, 0, 0]);
    setIsMoving(false);
    if (ballRef.current) {
      ballRef.current.position.set(position[0], position[1], position[2]);
      ballRef.current.rotation.set(0, 0, 0);
    }
    onPositionChange(position);
  };

  return {
    ballRef,
    velocity,
    isMoving,
    applyForce,
    resetBall,
    rotation
  };
};