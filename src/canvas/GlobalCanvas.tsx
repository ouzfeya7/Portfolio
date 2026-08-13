import { Canvas } from '@react-three/fiber';
import { Preload, View } from '@react-three/drei';
import { SceneController } from './SceneController';
import { AbstractCore } from './AbstractCore';
import { StarField } from './StarField';
import { useEffect, useState } from 'react';

export function GlobalCanvas() {
  const [eventSource, setEventSource] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setEventSource(document.getElementById('root'));
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0">
      <Canvas
        camera={{ position: [0, 0, 8], fov: 45 }}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
        dpr={Math.min(window.devicePixelRatio, 1.5)}
        eventSource={eventSource || undefined}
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
