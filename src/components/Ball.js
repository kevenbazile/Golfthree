// src/components/Ball.js
import React, { useEffect, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const FRICTION = 0.985;      // surface friction per frame (tweak)
const MIN_SPEED = 0.002;     // below this, stop the ball
const MAX_SPEED = 0.6;       // clamp runaway speeds
const RADIUS = 0.2;          // ball radius (matches geometry)

function aabbFromObstacle(ob) {
  // ob: { position: [x,y,z], size: [w,h,d] }
  const [x, y, z] = ob.position;
  const [w, h, d] = ob.size || [1,1,1];
  return {
    min: new THREE.Vector3(x - w/2, (y - h/2), z - d/2),
    max: new THREE.Vector3(x + w/2, (y + h/2), z + d/2)
  };
}

function willCollide(nextPos, obstacles) {
  // Sphere vs AABB collision (2D on XZ, with a little Y thickness)
  for (const ob of obstacles || []) {
    const box = aabbFromObstacle(ob);
    // expand on X/Z by ball radius to keep a tiny gap
    const expanded = {
      min: new THREE.Vector3(box.min.x - RADIUS, -Infinity, box.min.z - RADIUS),
      max: new THREE.Vector3(box.max.x + RADIUS,  Infinity, box.max.z + RADIUS),
    };
    if (
      nextPos.x >= expanded.min.x && nextPos.x <= expanded.max.x &&
      nextPos.z >= expanded.min.z && nextPos.z <= expanded.max.z
    ) {
      return { hit: true, box };
    }
  }
  return { hit: false };
}

const Ball = forwardRef(function Ball(
  { initialPosition = [0, 0.1, 0], onPositionChange, onPhysicsReady, obstacles = [] },
  _ref
) {
  const mesh = useRef();
  const [vel, setVel] = useState(new THREE.Vector3(0, 0, 0));
  const movingRef = useRef(false);

  // Imperative API for parent (GolfGame)
  useImperativeHandle(onPhysicsReady, () => ({
    applyForce(dir2, power) {
      // dir2: [dx,dz] normalized-ish; power: 0..1+ (you clamp in UI)
      const v = new THREE.Vector3(dir2[0], 0, dir2[1]).multiplyScalar(power * 0.25);
      // add to current velocity
      vel.add(v);
      movingRef.current = vel.lengthSq() > MIN_SPEED * MIN_SPEED;
    },
    get isMoving() {
      return movingRef.current;
    }
  }));

  useEffect(() => {
    if (mesh.current) {
      mesh.current.position.set(initialPosition[0], 0.1, initialPosition[2]);
      setVel(new THREE.Vector3(0,0,0));
      movingRef.current = false;
      onPositionChange?.([initialPosition[0], 0.1, initialPosition[2]]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPosition[0], initialPosition[1], initialPosition[2]]);

  useFrame(() => {
    if (!mesh.current) return;

    // clamp runaway
    if (vel.length() > MAX_SPEED) vel.setLength(MAX_SPEED);

    // next position (stay on ground y=0.1)
    const next = mesh.current.position.clone().add(vel);

    // basic wall/corner collision: reflect the axis that penetrates first
    const { hit, box } = willCollide(next, obstacles);
    if (hit) {
      // Determine which side was hit based on which axis is closest to box face
      const dxMin = Math.abs(next.x - box.min.x);
      const dxMax = Math.abs(box.max.x - next.x);
      const dzMin = Math.abs(next.z - box.min.z);
      const dzMax = Math.abs(box.max.z - next.z);
      const smallest = Math.min(dxMin, dxMax, dzMin, dzMax);

      if (smallest === dxMin || smallest === dxMax) {
        vel.x = -vel.x * 0.6; // reflect with damping
      } else {
        vel.z = -vel.z * 0.6;
      }
      // don't advance into the box; only apply friction this frame
    } else {
      mesh.current.position.copy(next);
    }

    // friction & stop
    vel.multiplyScalar(FRICTION);
    if (Math.abs(vel.x) < MIN_SPEED) vel.x = 0;
    if (Math.abs(vel.z) < MIN_SPEED) vel.z = 0;

    movingRef.current = vel.lengthSq() > 0;

    // keep ball on ground plane
    mesh.current.position.y = 0.1;

    onPositionChange?.([
      mesh.current.position.x,
      mesh.current.position.y,
      mesh.current.position.z
    ]);
  });

  return (
    <mesh ref={mesh} castShadow position={initialPosition}>
      <sphereGeometry args={[RADIUS, 24, 24]} />
      <meshStandardMaterial color="#ffffff" metalness={0.1} roughness={0.35} />
    </mesh>
  );
});

export default Ball;