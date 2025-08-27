import React from 'react';

const Obstacle = ({ position, size = [1, 1, 1], color = "#8B4513", type = "box" }) => {
  const renderObstacle = () => {
    switch (type) {
      case "cylinder":
        return <cylinderGeometry args={[size[0], size[1], size[2], 8]} />;
      case "sphere":
        return <sphereGeometry args={[size[0], 16, 16]} />;
      default:
        return <boxGeometry args={size} />;
    }
  };

  return (
    <mesh position={position}>
      {renderObstacle()}
      <meshLambertMaterial color={color} />
    </mesh>
  );
};

export default Obstacle;