// src/components/GolfGame.js
import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import Ball from './Ball';
import GolfCourse from './GolfCourse';
import UI from './UI';
import { useGameState } from '../hooks/useGameState';

function useGroundProjector() {
  const { camera, gl } = useThree();
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.1), []); // Ground at y=0.1
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const ndc = useMemo(() => new THREE.Vector2(), []);

  const project = (event) => {
    try {
      if (!event || !gl || !camera) return null;
      
      const rect = gl.domElement.getBoundingClientRect();
      if (!rect) return null;
      
      ndc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      
      raycaster.setFromCamera(ndc, camera);
      const point = new THREE.Vector3();
      const intersectPoint = raycaster.ray.intersectPlane(plane, point);
      
      // intersectPlane returns the point if successful, null if not
      return intersectPoint;
    } catch (error) {
      console.warn('Ground projection failed:', error);
      return null;
    }
  };
  return project;
}

function AimLine({ from, to }) {
  const points = useMemo(() => {
    if (!from || !to) return [new THREE.Vector3(), new THREE.Vector3()];
    return [from, to];
  }, [from, to]);

  return (
    <line>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={2}
          array={new Float32Array([
            points[0].x, points[0].y, points[0].z,
            points[1].x, points[1].y, points[1].z
          ])}
          itemSize={3}
        />
      </bufferGeometry>
      <lineBasicMaterial color="#ffff00" linewidth={3} />
    </line>
  );
}

const GolfGame = () => {
  const [ballPosition, setBallPosition] = useState([0, 0.1, -2]);
  const [ballPhysics, setBallPhysics] = useState(null);

  const gameState = useGameState();

  // Drag-aim state
  const [isAiming, setIsAiming] = useState(false);
  const aimStartWorld = useRef(new THREE.Vector3(0, 0, 0));
  const aimCurrentWorld = useRef(new THREE.Vector3(0, 0, 0));

  const handleHoleComplete = () => {
    // advance to next hole after a moment
    setTimeout(() => {
      const nextPosition = gameState.completeHole();
      if (nextPosition) setBallPosition(nextPosition);
    }, 1000);
  };

  const handleReset = () => {
    const startPosition = gameState.resetGame();
    setBallPosition(startPosition);
  };

  const setBallPhysicsRef = (physicsRef) => {
    setBallPhysics(physicsRef);
  };

  const getCurrentObstacles = () => {
    const currentHole = gameState.getCurrentHole();
    return currentHole ? currentHole.obstacles : [];
  };

  // pointer handlers on the Canvas
  const EventsLayer = () => {
    const project = useGroundProjector();

    const onPointerDown = (e) => {
      if (!ballPhysics || ballPhysics.isMoving) return;
      e.stopPropagation();
      
      const p = project(e);
      // More robust null checking
      if (!p || p === null || typeof p !== 'object') {
        console.warn('Failed to project point to ground');
        return;
      }
      
      try {
        // Double check that refs are not null
        if (!aimStartWorld.current) {
          aimStartWorld.current = new THREE.Vector3(0, 0, 0);
        }
        if (!aimCurrentWorld.current) {
          aimCurrentWorld.current = new THREE.Vector3(0, 0, 0);
        }
        
        aimStartWorld.current.copy(p);
        aimCurrentWorld.current.copy(p);
        setIsAiming(true);
      } catch (error) {
        console.error('Error setting aim position:', error);
        // Reset refs if they got corrupted
        aimStartWorld.current = new THREE.Vector3(0, 0, 0);
        aimCurrentWorld.current = new THREE.Vector3(0, 0, 0);
      }
    };

    const onPointerMove = (e) => {
      if (!isAiming) return;
      e.stopPropagation();
      
      const p = project(e);
      // More robust null checking
      if (!p || p === null || typeof p !== 'object') {
        return;
      }
      
      try {
        // Double check that ref is not null
        if (!aimCurrentWorld.current) {
          aimCurrentWorld.current = new THREE.Vector3(0, 0, 0);
        }
        
        aimCurrentWorld.current.copy(p);
      } catch (error) {
        console.error('Error updating aim position:', error);
        // Reset ref if it got corrupted
        aimCurrentWorld.current = new THREE.Vector3(0, 0, 0);
      }
    };

    const onPointerUp = (e) => {
      if (!isAiming) return;
      e.stopPropagation();
      setIsAiming(false);
      // compute direction (from ball to release vector)
      const from = new THREE.Vector3(ballPosition[0], 0, ballPosition[2]);
      const to = aimCurrentWorld.current.clone();
      const v = to.sub(from); // drag vector
      // In golf: pulling back increases power, direction is opposite of pull
      // So we invert the vector (hit towards the opposite of the drag)
      const dir = v.clone().normalize().multiplyScalar(-1);

      // Power based on drag distance, clamped
      const dist = Math.min(v.length(), 8); // max drag length
      const power = dist / 8; // 0..1

      if (ballPhysics && power > 0.02) {
        ballPhysics.applyForce([dir.x, dir.z], power);
        gameState.addStroke();
      }
    };

    return (
      <mesh
        // giant invisible plane to capture input; sits at y=0
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      >
        <planeGeometry args={[200, 200]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    );
  };

  const aimFrom = useMemo(() => {
    if (!isAiming) return null;
    return new THREE.Vector3(ballPosition[0], 0.12, ballPosition[2]);
  }, [isAiming, ballPosition]);

  const aimTo = useMemo(() => {
    if (!isAiming) return null;
    // draw the line in the *opposite* direction of the pull (like a slingshot)
    const from = new THREE.Vector3(ballPosition[0], 0.12, ballPosition[2]);
    const v = aimCurrentWorld.current.clone().sub(from).multiplyScalar(-1);
    const capped = v.setLength(Math.min(v.length(), 8));
    return from.clone().add(capped);
  }, [isAiming, ballPosition, aimCurrentWorld.current]);

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      <UI
        gameState={gameState}
        onReset={handleReset}
        // These two props can be used in your UI to show "Aiming" or "Ball moving" states if you want
        isMoving={ballPhysics?.isMoving || false}
        showPowerMeter={false} // now handled by drag mechanic
        isAiming={isAiming}
      />

      <Canvas camera={{ position: [0, 10, 8], fov: 60 }} style={{ cursor: isAiming ? 'grabbing' : 'grab' }}>
        <ambientLight intensity={0.45} />
        <directionalLight position={[10, 10, 5]} intensity={1} castShadow />

        <OrbitControls enablePan enableZoom enableRotate minDistance={5} maxDistance={25} maxPolarAngle={Math.PI / 2.1} />

        {/* Input capture & aim indicator */}
        <EventsLayer />
        {isAiming && aimFrom && aimTo && <AimLine from={aimFrom} to={aimTo} />}

        <Ball
          initialPosition={ballPosition}
          onPositionChange={setBallPosition}
          onPhysicsReady={setBallPhysicsRef}
          obstacles={getCurrentObstacles()}
        />

        <GolfCourse
          gameState={gameState}
          ballPosition={ballPosition}
          onHoleComplete={handleHoleComplete}
        />
      </Canvas>
    </div>
  );
};

export default GolfGame;