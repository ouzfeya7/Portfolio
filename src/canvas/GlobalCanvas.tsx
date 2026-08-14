import { Canvas } from '@react-three/fiber';
import { Preload, View } from '@react-three/drei';
import { SceneController } from './SceneController';
import { AbstractCore } from './AbstractCore';
import { StarField } from './StarField';

export function GlobalCanvas() {
  return (
    // pointer-events-none: le canvas 3D ne capture JAMAIS les événements souris/touch
    // Le scroll natif du navigateur reste totalement libre à 1 doigt.
    // Les interactions robot sont gérées manuellement via les listeners dans SpatialAnomaly.
    <div className="fixed inset-0 pointer-events-none z-0">
      <Canvas
        camera={{ position: [0, 0, 8], fov: 45 }}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
        dpr={Math.min(window.devicePixelRatio, 1.5)}
        // Pas d'eventSource sur #root : on laisse le scroll natif intact sur mobile
        // R3F n'attachera ses listeners qu'au canvas lui-même (qui est pointer-events-none)
        style={{ touchAction: 'pan-y' }} // sécurité supplémentaire
      >
        <fog attach="fog" args={['#050505', 5, 40]} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1.5} color="#00f0ff" />
        <directionalLight position={[-10, -10, -5]} intensity={1.5} color="#f97316" />
        
        <SceneController />
        <StarField />
        <AbstractCore />

        <Preload all />
        <View.Port />
      </Canvas>
    </div>
  );
}
