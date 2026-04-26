import { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

function ShootingStar({ color, speed, delay, size }: { color: string, speed: number, delay: number, size: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const trailRef = useRef<THREE.Mesh>(null);
  
  // Random start position high up and to the right
  const [startPos] = useState(() => new THREE.Vector3(
    (Math.random() - 0.5) * 40 + 20, // Start more to the right
    (Math.random() - 0.5) * 20 + 20, // Start high
    (Math.random() - 0.5) * 20 - 10
  ));

  useFrame((state) => {
    if (!meshRef.current || !trailRef.current) return;
    const time = state.clock.elapsedTime - delay;
    if (time < 0) {
      meshRef.current.visible = false;
      trailRef.current.visible = false;
      return;
    }
    
    meshRef.current.visible = true;
    trailRef.current.visible = true;
    
    // Move rapidly diagonally down-left (like typical shooting stars)
    const cycle = 15; // length of one cycle
    const progress = (time * speed) % cycle; 
    
    // If just starting a new cycle, pick a new random position
    if (progress < 0.1) {
        startPos.x = (Math.random() - 0.5) * 40 + 20;
        startPos.y = (Math.random() - 0.5) * 20 + 20;
        startPos.z = (Math.random() - 0.5) * 20 - 10;
    }

    const currentX = startPos.x - progress * 6;
    const currentY = startPos.y - progress * 4;
    const currentZ = startPos.z - progress * 2;
    
    meshRef.current.position.set(currentX, currentY, currentZ);
    trailRef.current.position.set(currentX + 1.5 * size, currentY + 1 * size, currentZ + 0.5 * size); // Offset trail slightly behind

    // Fade out as it goes
    const opacity = Math.max(0, 1 - (progress / (cycle * 0.5)));
    (meshRef.current.material as THREE.MeshBasicMaterial).opacity = opacity;
    (trailRef.current.material as THREE.MeshBasicMaterial).opacity = opacity * 0.3;
  });

  // Calculate rotation to match trajectory vector (-6, -4, -2)
  const direction = new THREE.Vector3(-6, -4, -2).normalize();
  const axis = new THREE.Vector3(0, 1, 0);
  const quaternion = new THREE.Quaternion().setFromUnitVectors(axis, direction);
  const euler = new THREE.Euler().setFromQuaternion(quaternion);

  return (
    <group>
      {/* Bright head */}
      <mesh ref={meshRef} rotation={euler}>
        <cylinderGeometry args={[0.01 * size, 0.04 * size, 0.5 * size, 4]} />
        <meshBasicMaterial color={color} transparent opacity={1} />
      </mesh>
      {/* Long trailing tail */}
      <mesh ref={trailRef} rotation={euler}>
        <cylinderGeometry args={[0.04 * size, 0.001 * size, 3 * size, 4]} />
        <meshBasicMaterial color={color} transparent opacity={0.3} />
      </mesh>
    </group>
  );
}

function ShootingStars() {
  // Create 6 shooting stars with different timings
  return (
    <group>
      {Array.from({ length: 6 }).map((_, i) => (
        <ShootingStar 
          key={i} 
          color={i % 3 === 0 ? "#ffb703" : "#00f0ff"} // Mix of gold and cyan
          speed={1 + Math.random() * 2} // Fast speed
          delay={Math.random() * 15} // Random spawn delays
          size={0.8 + Math.random() * 1.5}
        />
      ))}
    </group>
  );
}

function SpaceDust() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.02;
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.01) * 0.05;
    }
  });

  return (
    <group ref={groupRef}>
      <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={1} />
      <Sparkles count={150} scale={12} size={1.5} speed={0.4} opacity={0.3} color="#00f0ff" />
      <Sparkles count={100} scale={15} size={2.5} speed={0.2} opacity={0.2} color="#ffb703" />
    </group>
  );
}

export function Scene3D() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 opacity-60">
      <Canvas style={{ pointerEvents: 'none' }} camera={{ position: [0, 0, 1] }}>
        <fog attach="fog" args={['#050505', 5, 30]} />
        <ambientLight intensity={0.5} />
        <SpaceDust />
        <ShootingStars />
      </Canvas>
    </div>
  );
}
