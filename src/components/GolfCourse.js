// src/components/GolfCourse.js
import React, { useEffect } from 'react';
import Hole from './Hole';
import Obstacle from './Obstacle';
import * as THREE from 'three';

const GolfCourse = ({ gameState, ballPosition, onHoleComplete }) => {
  const { holes, currentHole } = gameState;
  const currentHoleData = holes[currentHole];

  // Enhanced hole completion detection
  useEffect(() => {
    const holePos = currentHoleData.position;
    const distance = Math.sqrt(
      Math.pow(ballPosition[0] - holePos[0], 2) +
      Math.pow(ballPosition[2] - holePos[2], 2)
    );
    
    // More forgiving hole detection - ball just needs to be close and slow
    if (distance < 0.35 && ballPosition[1] < 0.25) {
      // Add a slight delay for dramatic effect
      setTimeout(() => {
        onHoleComplete();
      }, 800);
    }
  }, [ballPosition, currentHoleData.position, onHoleComplete]);

  // Create realistic grass texture effect
  const grassMaterial = new THREE.MeshLambertMaterial({
    color: '#2d5a27',
    transparent: false,
  });

  const fairwayMaterial = new THREE.MeshLambertMaterial({
    color: '#4a7c59',
  });

  return (
    <>
      {/* Main course ground with realistic coloring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[32, 32]} />
        <meshLambertMaterial color="#1a4c1a" />
      </mesh>
      
      {/* Fairway areas - lighter green paths to holes */}
      {holes.map((hole, index) => {
        const isActive = index === currentHole;
        return (
          <group key={`fairway-${index}`}>
            {/* Fairway path */}
            <mesh 
              rotation={[-Math.PI / 2, 0, 0]} 
              position={[hole.position[0] / 2, 0, hole.position[2] / 2]}
              receiveShadow
            >
              <planeGeometry args={[8, Math.abs(hole.position[2]) + 2]} />
              <meshLambertMaterial color={isActive ? "#5a8a5a" : "#4a7a4a"} transparent opacity={0.8} />
            </mesh>
            
            {/* Tee area */}
            <mesh 
              rotation={[-Math.PI / 2, 0, 0]} 
              position={[0, 0.005, 0]}
              receiveShadow
            >
              <circleGeometry args={[1.5, 16]} />
              <meshLambertMaterial color="#6b8e6b" />
            </mesh>
            
            {/* Green area around hole */}
            <mesh 
              rotation={[-Math.PI / 2, 0, 0]} 
              position={[hole.position[0], 0.005, hole.position[2]]}
              receiveShadow
            >
              <circleGeometry args={[2, 16]} />
              <meshLambertMaterial color={isActive ? "#7cb37c" : "#6ba36b"} />
            </mesh>
          </group>
        );
      })}
      
      {/* Course boundaries - realistic stone walls */}
      <group>
        <Obstacle position={[15.5, 0.5, 0]} size={[1, 1, 32]} color="#666666" />
        <Obstacle position={[-15.5, 0.5, 0]} size={[1, 1, 32]} color="#666666" />
        <Obstacle position={[0, 0.5, 15.5]} size={[31, 1, 1]} color="#666666" />
        <Obstacle position={[0, 0.5, -15.5]} size={[31, 1, 1]} color="#666666" />
      </group>
      
      {/* All holes with enhanced visualization */}
      {holes.map((hole, index) => (
        <Hole 
          key={index} 
          position={hole.position} 
          isActive={index === currentHole}
          holeNumber={index + 1}
          par={hole.par}
        />
      ))}
      
      {/* Current hole obstacles with variety */}
      {currentHoleData.obstacles.map((obstacle, index) => (
        <Obstacle 
          key={`obstacle-${currentHole}-${index}`}
          position={obstacle.position}
          size={obstacle.size}
          color={obstacle.color || "#8B4513"}
          type={obstacle.type || "box"}
        />
      ))}
      
      {/* Environmental elements for atmosphere */}
      <group>
        {/* Trees around the course */}
        {[-10, -5, 5, 10].map((x, i) => (
          <group key={`tree-${i}`}>
            {/* Tree trunk */}
            <mesh position={[x, 1, 12]}>
              <cylinderGeometry args={[0.3, 0.4, 2, 8]} />
              <meshLambertMaterial color="#8B4513" />
            </mesh>
            {/* Tree foliage */}
            <mesh position={[x, 2.5, 12]}>
              <sphereGeometry args={[1.5, 8, 8]} />
              <meshLambertMaterial color="#228B22" />
            </mesh>
          </group>
        ))}
        
        {/* Additional scattered trees */}
        {[
          { pos: [12, 1, -8], size: 1.2 },
          { pos: [-12, 1, 8], size: 1.0 },
          { pos: [8, 1, -12], size: 1.3 },
          { pos: [-8, 1, -10], size: 0.9 }
        ].map((tree, i) => (
          <group key={`scattered-tree-${i}`}>
            <mesh position={[tree.pos[0], tree.pos[1], tree.pos[2]]}>
              <cylinderGeometry args={[0.2, 0.3, 1.5, 6]} />
              <meshLambertMaterial color="#654321" />
            </mesh>
            <mesh position={[tree.pos[0], tree.pos[1] + 1.2, tree.pos[2]]}>
              <sphereGeometry args={[tree.size, 6, 6]} />
              <meshLambertMaterial color="#2F4F2F" />
            </mesh>
          </group>
        ))}
        
        {/* Sand bunkers for added challenge */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3, 0.02, 5]} receiveShadow>
          <circleGeometry args={[1.5, 12]} />
          <meshLambertMaterial color="#F4A460" />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-4, 0.02, -2]} receiveShadow>
          <circleGeometry args={[1.2, 10]} />
          <meshLambertMaterial color="#DEB887" />
        </mesh>
      </group>
    </>
  );
};

export default GolfCourse;