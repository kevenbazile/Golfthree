import React from 'react';
import { Text } from '@react-three/drei';

const Hole = ({ position, isActive, holeNumber, par }) => {
  return (
    <group position={position}>
      {/* Hole cylinder */}
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.1, 16]} />
        <meshLambertMaterial color={isActive ? "#ffff00" : "#000000"} />
      </mesh>
      
      {/* Hole ring */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.25, 0.35, 16]} />
        <meshLambertMaterial color={isActive ? "#ffff00" : "#333333"} />
      </mesh>
      
      {/* Hole label */}
      <Text
        position={[0, 2, 0]}
        fontSize={0.8}
        color={isActive ? "yellow" : "white"}
        anchorX="center"
        anchorY="middle"
      >
        Hole {holeNumber} (Par {par})
      </Text>
    </group>
  );
};

export default Hole;