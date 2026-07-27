import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../store/useStore';

export function AbstractCore() {
  const meshRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const scrollVelocity = useStore((state) => state.scrollVelocity);
  const activeSection = useStore((state) => state.activeSection);

  useFrame((state, delta) => {
    if (!meshRef.current || !innerRef.current) return;
    
    const time = state.clock.elapsedTime;
    
    // Base rotation + rotation based on scroll velocity
    meshRef.current.rotation.y += delta * 0.2 + (scrollVelocity * 0.002);
    meshRef.current.rotation.x += delta * 0.3;
    
    innerRef.current.rotation.y -= delta * 0.4;
    innerRef.current.rotation.z += delta * 0.2;
    
    // Floating
    meshRef.current.position.y = Math.sin(time * 2) * 0.2;
    
    // Deform based on scroll velocity
    const scaleY = 1 + Math.abs(scrollVelocity) * 0.005;
    const scaleXZ = 1 - Math.abs(scrollVelocity) * 0.002;
    
    meshRef.current.scale.set(
      THREE.MathUtils.lerp(meshRef.current.scale.x, Math.max(0.5, scaleXZ), 0.1),
      THREE.MathUtils.lerp(meshRef.current.scale.y, Math.min(3, scaleY), 0.1),
      THREE.MathUtils.lerp(meshRef.current.scale.z, Math.max(0.5, scaleXZ), 0.1)
    );

    // Position based on active section (smooth transition)
    let targetX = 3.5;
    let targetY = 0;
    
    switch (activeSection) {
      case 'hero': targetX = 3.5; targetY = 0; break;
      case 'about': targetX = -3.5; targetY = 0; break;
      case 'skills': targetX = 0; targetY = 2; break;
      case 'projects': targetX = 4; targetY = -1; break;
      default: targetX = 3.5; targetY = 0;
    }

    meshRef.current.parent!.position.x = THREE.MathUtils.lerp(meshRef.current.parent!.position.x, targetX, 0.05);
    meshRef.current.parent!.position.y = THREE.MathUtils.lerp(meshRef.current.parent!.position.y, targetY, 0.05);
  });

  return (
    <group position={[3.5, 0, 0]}>
      <mesh ref={meshRef}>
        <icosahedronGeometry args={[1.8, 1]} />
        <meshPhysicalMaterial 
          color="#0a0a0a"
          emissive="#00f0ff"
          emissiveIntensity={0.1}
          wireframe={true}
          roughness={0.2}
          metalness={1}
          transmission={0.9}
          thickness={0.5}
        />
      </mesh>
      {/* Inner glowing core */}
      <mesh ref={innerRef}>
        <octahedronGeometry args={[0.8, 0]} />
        <meshBasicMaterial color="#f97316" wireframe={true} transparent opacity={0.6} />
      </mesh>
    </group>
  );
}
