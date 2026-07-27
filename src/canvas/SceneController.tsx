import { useFrame, useThree } from '@react-three/fiber';
import { useStore } from '../store/useStore';
import * as THREE from 'three';

export function SceneController() {
  const { camera } = useThree();
  const scrollY = useStore((state) => state.scrollY);
  const scrollVelocity = useStore((state) => state.scrollVelocity);

  useFrame(() => {
    // Dynamically adjust FOV based on scroll velocity for "warp" effect
    // Cast to PerspectiveCamera — FOV only exists on perspective cameras
    const perspCam = camera as THREE.PerspectiveCamera;
    const targetFov = 45 + Math.min(Math.abs(scrollVelocity) * 0.5, 30);
    perspCam.fov = THREE.MathUtils.lerp(perspCam.fov, targetFov, 0.1);
    camera.updateProjectionMatrix();

    // Move camera through space based on scroll
    // The deeper you scroll, the closer the camera moves on Z
    const targetZ = 8 - (scrollY * 0.002);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.1);
    
    // Add subtle floating effect to the camera
    const time = Date.now() * 0.001;
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, Math.sin(time) * 0.2, 0.05);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, Math.cos(time * 0.8) * 0.1, 0.05);
  });

  return null;
}
