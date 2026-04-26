import { useRef, Suspense, useEffect, useState, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, useAnimations, Trail } from '@react-three/drei';
import * as THREE from 'three';
import { SkeletonUtils } from 'three-stdlib';

// On ramène exactement le même modèle que celui du globe !
const SOLDIER_URL = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/models/gltf/Soldier.glb';
useGLTF.preload(SOLDIER_URL);

const SECTIONS = ['hero','about','skills','experience','projects','blogs','contact'];

function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }

type Scenario = {
  x: number;     
  y: number;     
  rotY: number;  
  anim: string; // Doit être strictement 'Idle', 'Walk', ou 'Run' pour le Soldat
  motion: 'landing' | 'inspect' | 'combat_dance' | 'dash' | 'gravity_defy' | 'sit_stealth' | 'transmit';
};

const SCENARIOS: Record<string, Scenario> = {
  hero: { x: 3.5, y: -1.8, rotY: -0.5, anim: 'Idle', motion: 'landing' },
  about: { x: 0, y: -2.0, rotY: 0, anim: 'Walk', motion: 'inspect' },
  skills: { x: 0, y: -1.0, rotY: 0, anim: 'Run', motion: 'combat_dance' }, 
  experience: { x: 4.0, y: -1.8, rotY: -1.5, anim: 'Run', motion: 'dash' },
  projects: { x: 0, y: 3.0, rotY: -Math.PI / 2, anim: 'Run', motion: 'gravity_defy' },
  blogs: { x: -4.0, y: -1.8, rotY: 1.0, anim: 'Walk', motion: 'sit_stealth' },
  contact: { x: 3.5, y: -2.0, rotY: -0.5, anim: 'Idle', motion: 'transmit' },
};

function CinematicRobot({ scenario }: { scenario: Scenario }) {
  const grp = useRef<THREE.Group>(null);
  const meshGroup = useRef<THREE.Group>(null);
  const hitboxRef = useRef<THREE.Mesh>(null);
  const { camera, raycaster } = useThree();
  
  const { scene, animations } = useGLTF(SOLDIER_URL);
  const clone = useMemo(() => SkeletonUtils.clone(scene), [scene]);
  const { actions } = useAnimations(animations, meshGroup);
  
  const curAnim = useRef('Idle');
  const tgtX = useRef(scenario.x);
  const tgtY = useRef(scenario.y);
  
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 });
  const manualRot = useRef({ x: 0, y: 0 });
  const manualPos = useRef({ x: 0, y: 0 });
  const isDraggingMesh = useRef(false);
  const dragMode = useRef<'translate' | 'rotate' | null>(null);
  const isManuallyPositioned = useRef(false);
  
  const glitchTime = useRef(0);
  const scannerRef = useRef<THREE.SpotLight>(null);
  const scannerTarget = useMemo(() => new THREE.Object3D(), []);

  // Détection des os pour un contrôle fin (baisser les bras)
  const armBones = useMemo(() => {
    let leftUpperArm: THREE.Bone | null = null;
    let rightUpperArm: THREE.Bone | null = null;
    let leftForeArm: THREE.Bone | null = null;
    let rightForeArm: THREE.Bone | null = null;
    let headBone: THREE.Bone | null = null;
    clone.traverse((object) => {
      if (object instanceof THREE.Bone) {
        if (object.name === 'mixamorigLeftArm') leftUpperArm = object;
        if (object.name === 'mixamorigRightArm') rightUpperArm = object;
        if (object.name === 'mixamorigLeftForeArm') leftForeArm = object;
        if (object.name === 'mixamorigRightForeArm') rightForeArm = object;
        if (object.name === 'mixamorigHead' || object.name === 'mixamorigNeck') headBone = object;
      }
    });
    return { leftUpperArm, rightUpperArm, leftForeArm, rightForeArm, headBone };
  }, [clone]);

  // Appliquer le look "Vrai Robot Physique" mais avec des propriétés cinématiques
  const materials = useMemo(() => {
    const mats: THREE.MeshStandardMaterial[] = [];
    clone.traverse(c => {
      if (c instanceof THREE.Mesh && c.material) {
        const originalMat = Array.isArray(c.material) ? c.material[0] : c.material;
        const mat = originalMat.clone() as THREE.MeshStandardMaterial;
        
        // Rendu physique réaliste mais métallique
        mat.metalness = 0.6;
        mat.roughness = 0.4;
        mat.transparent = true;
        mat.opacity = 1;
        
        // Capacité d'émission pour les effets
        mat.emissive = new THREE.Color("#00f0ff");
        mat.emissiveIntensity = 0; 
        
        c.material = mat;
        c.castShadow = true;
        c.receiveShadow = true;
        mats.push(mat);
      }
    });
    return mats;
  }, [clone]);

  // Jouer la bonne animation
  useEffect(() => {
    tgtX.current = scenario.x;
    tgtY.current = scenario.y;
    
    // Le soldat a 'Idle', 'Walk', 'Run'. Pas de T-Pose !
    const animToPlay = actions[scenario.anim] ? scenario.anim : 'Idle';
    
    if (animToPlay !== curAnim.current && actions[animToPlay]) {
      const prevAction = actions[curAnim.current];
      const nextAction = actions[animToPlay];
      
      if (prevAction && nextAction) {
        nextAction.reset().fadeIn(0.5).play();
        prevAction.fadeOut(0.5);
      } else if (nextAction) {
        nextAction.play();
      }
      curAnim.current = animToPlay;
    }
    
    // Effet visuel au changement de section
    glitchTime.current = 1.0;
  }, [scenario, actions]);

  // Écouteurs globaux pour permettre de manipuler le robot librement
  useEffect(() => {
    const handleDown = (clientX: number, clientY: number, target: EventTarget | null, isRotate: boolean) => {
      if ((target as HTMLElement)?.closest('a, button')) return;
      
      // Raycasting pour vérifier si on clique SUR le robot
      const x = (clientX / window.innerWidth) * 2 - 1;
      const y = -(clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
      
      if (hitboxRef.current) {
        const intersects = raycaster.intersectObject(hitboxRef.current);
        if (intersects.length > 0) {
          isDraggingMesh.current = true;
          dragMode.current = isRotate ? 'rotate' : 'translate';
          document.body.style.cursor = 'grabbing';
          if (!isManuallyPositioned.current) {
            isManuallyPositioned.current = true;
            manualPos.current.x = grp.current?.position.x || tgtX.current;
            manualPos.current.y = grp.current?.position.y || tgtY.current;
            manualRot.current.y = grp.current?.rotation.y || scenario.rotY;
            manualRot.current.x = grp.current?.rotation.x || 0;
          }
        } else {
          isDraggingMesh.current = false;
          dragMode.current = 'rotate';
        }
      }
      dragRef.current = { active: true, lastX: clientX, lastY: clientY };
    };

    const handleMove = (clientX: number, clientY: number) => {
      if (!dragRef.current.active) return;
      const dx = clientX - dragRef.current.lastX;
      const dy = clientY - dragRef.current.lastY;
      
      if (isDraggingMesh.current && dragMode.current === 'translate') {
        // Translation
        manualPos.current.x += dx * 0.015;
        manualPos.current.y -= dy * 0.015;
      } else {
        // Rotation
        manualRot.current.y += dx * 0.01;
        manualRot.current.x += dy * 0.01;
      }
      dragRef.current.lastX = clientX;
      dragRef.current.lastY = clientY;
    };

    const handleUp = () => {
      dragRef.current.active = false;
      isDraggingMesh.current = false;
      document.body.style.cursor = 'none'; // Revenir au CustomCursor
    };

    const onDown = (e: PointerEvent) => handleDown(e.clientX, e.clientY, e.target, e.button === 2);
    const onMove = (e: PointerEvent) => handleMove(e.clientX, e.clientY);
    const onTouchStart = (e: TouchEvent) => handleDown(e.touches[0].clientX, e.touches[0].clientY, e.target, e.touches.length >= 2);
    const onTouchMove = (e: TouchEvent) => handleMove(e.touches[0].clientX, e.touches[0].clientY);

    const handleDoubleClick = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const yCorrected = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(new THREE.Vector2(x, yCorrected), camera);
      
      if (hitboxRef.current) {
        const intersects = raycaster.intersectObject(hitboxRef.current);
        if (intersects.length > 0) {
          // Double clic sur le robot = réinitialisation
          isManuallyPositioned.current = false;
          manualPos.current = { x: 0, y: 0 };
          manualRot.current = { x: 0, y: 0 };
          return;
        }
      }

      // Double clic ailleurs = téléportation
      const vec = new THREE.Vector3(x, yCorrected, 0.5);
      vec.unproject(camera);
      const dir = vec.sub(camera.position).normalize();
      const distance = -camera.position.z / dir.z; 
      const pos = camera.position.clone().add(dir.multiplyScalar(distance));

      if (!isManuallyPositioned.current) {
         manualRot.current.y = grp.current?.rotation.y || scenario.rotY;
         manualRot.current.x = grp.current?.rotation.x || 0;
      }
      isManuallyPositioned.current = true;
      manualPos.current = { x: pos.x, y: pos.y };
    };

    const handleWheel = (e: WheelEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
      
      if (hitboxRef.current) {
        const intersects = raycaster.intersectObject(hitboxRef.current);
        if (intersects.length > 0) {
          e.preventDefault();
          if (!isManuallyPositioned.current) {
            isManuallyPositioned.current = true;
            manualPos.current.x = grp.current?.position.x || tgtX.current;
            manualPos.current.y = grp.current?.position.y || tgtY.current;
            manualRot.current.y = grp.current?.rotation.y || scenario.rotY;
            manualRot.current.x = grp.current?.rotation.x || 0;
          }
          manualRot.current.y += e.deltaX * 0.005;
          manualRot.current.x += e.deltaY * 0.005;
        }
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (hitboxRef.current) {
        const x = (e.clientX / window.innerWidth) * 2 - 1;
        const y = -(e.clientY / window.innerHeight) * 2 + 1;
        raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
        const intersects = raycaster.intersectObject(hitboxRef.current);
        if (intersects.length > 0) e.preventDefault();
      }
    };

    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', handleUp);
    window.addEventListener('dblclick', handleDoubleClick);
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('contextmenu', handleContextMenu);
    
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', handleUp);
      window.removeEventListener('dblclick', handleDoubleClick);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('contextmenu', handleContextMenu);
    };
  }, [camera, raycaster]);

  // S'assurer que Idle démarre au début
  useEffect(() => {
     if (actions['Idle'] && curAnim.current === 'Idle') {
         actions['Idle'].play();
     }
  }, [actions]);

  useFrame((state) => {
    if (!grp.current || !meshGroup.current) return;
    const t = state.clock.elapsedTime;
    const g = grp.current; 
    const m = meshGroup.current;

    // --- INTERACTIVITÉ INTUITIVE (Regarde la souris) ---
    const mouseX = (state.pointer.x * state.viewport.width) / 2;
    const mouseY = (state.pointer.y * state.viewport.height) / 2;
    
    let lookTargetX = scenario.rotY;
    let lookTargetY = 0;

    if (scenario.motion !== 'gravity_defy' && scenario.motion !== 'dash' && scenario.motion !== 'combat_dance') {
        if (!isManuallyPositioned.current) {
            lookTargetX = scenario.rotY + (state.pointer.x * 0.8);
            lookTargetY = (state.pointer.y * 0.4);
        } else {
            lookTargetX = 0;
            lookTargetY = 0;
        }
    }

    // --- GESTION DES EFFETS VISUELS ---
    if (glitchTime.current > 0) {
       glitchTime.current -= 0.04;
       const isGlitch = Math.random() > 0.5 && glitchTime.current > 0.2;
       
       materials.forEach(mat => {
         if (scenario.motion === 'sit_stealth') return; 
         mat.wireframe = isGlitch;
         mat.emissiveIntensity = isGlitch ? 2.0 : 0.0;
         mat.opacity = isGlitch ? 0.6 : 1.0;
       });
       
       if (isGlitch) {
         m.position.x = (Math.random() - 0.5) * 0.2; 
       } else {
         m.position.x = lerp(m.position.x, 0, 0.2);
       }
    } else {
       m.position.x = lerp(m.position.x, 0, 0.1);
       if (scenario.motion !== 'sit_stealth') {
          materials.forEach(mat => {
            mat.wireframe = false;
            mat.emissiveIntensity = 0.0;
            mat.opacity = 1.0;
          });
       }
    }

    // --- POSITIONS ---
    if (scenario.motion !== 'dash' && scenario.motion !== 'gravity_defy') {
       if (isManuallyPositioned.current) {
          g.position.x = lerp(g.position.x, manualPos.current.x, 0.08);
          // Tiny float even when manually positioned so it feels alive
          g.position.y = lerp(g.position.y, manualPos.current.y + Math.sin(t * 2.5) * 0.02, 0.08);
       } else {
          g.position.x = lerp(g.position.x, tgtX.current + manualPos.current.x, 0.04);
          // Graceful floating idle animation
          g.position.y = lerp(g.position.y, tgtY.current + manualPos.current.y + Math.sin(t * 2) * 0.08, 0.04);
       }
    }
    
    // Décroissance douce de la manipulation si on ne clique plus (effet ressort élastique)
    // Ne s'applique que si le robot n'a pas été figé manuellement (double-clic)
    if (!dragRef.current.active && !isManuallyPositioned.current) {
       manualRot.current.x = lerp(manualRot.current.x, 0, 0.03);
       manualRot.current.y = lerp(manualRot.current.y, 0, 0.03);
       manualPos.current.x = lerp(manualPos.current.x, 0, 0.02);
       manualPos.current.y = lerp(manualPos.current.y, 0, 0.02);
    }
    
    // --- RÉALISME : Respiration et micro-mouvements ---
    const breathing = Math.sin(t * 1.5) * 0.02;
    const shoulderRotation = 1.5; // Complètement baissé (~85 degrés)

    // Appliquer l'abaissement des bras et mouvement de tête si en Idle
    if (curAnim.current === 'Idle') {
      if (armBones.leftUpperArm) {
          armBones.leftUpperArm.rotation.z = shoulderRotation + breathing;
          armBones.leftUpperArm.rotation.x = 0.1; // Légèrement vers l'avant
      }
      if (armBones.rightUpperArm) {
          armBones.rightUpperArm.rotation.z = -shoulderRotation - breathing;
          armBones.rightUpperArm.rotation.x = 0.1;
      }
      if (armBones.leftForeArm) {
          armBones.leftForeArm.rotation.z = 0.1;
          armBones.leftForeArm.rotation.x = 0.1;
      }
      if (armBones.rightForeArm) {
          armBones.rightForeArm.rotation.z = -0.1;
          armBones.rightForeArm.rotation.x = 0.1;
      }
      if (armBones.headBone && !dragRef.current.active) {
        // La tête regarde autour de manière plus vivante
        armBones.headBone.rotation.y = Math.sin(t * 0.8) * 0.15;
        armBones.headBone.rotation.x = Math.cos(t * 1.2) * 0.08;
      }
    }
    
    const finalRotY = lookTargetX + manualRot.current.y;
    const finalRotX = lookTargetY + manualRot.current.x;

    if (isManuallyPositioned.current) {
      // S'il est manipulé manuellement, on bypass les chorégraphies
      g.rotation.y = lerp(g.rotation.y, finalRotY, 0.1);
      g.rotation.x = lerp(g.rotation.x, finalRotX, 0.1);
      g.rotation.z = lerp(g.rotation.z, 0, 0.1);
      g.position.z = lerp(g.position.z, 0, 0.1);
      
      // On garde quand même l'effet du scanner si on est dans about
      if (scannerRef.current) {
         scannerRef.current.intensity = scenario.motion === 'inspect' ? 15 : 0;
      }
    } else {
      if (scenario.motion !== 'gravity_defy' && scenario.motion !== 'combat_dance') {
        g.rotation.z = lerp(g.rotation.z, 0, 0.05);
        g.rotation.y = lerp(g.rotation.y, finalRotY, 0.1);
        g.rotation.x = lerp(g.rotation.x, finalRotX, 0.1);
      }

      // --- ACCESSOIRES CINÉMATIQUES ---
      if (scannerRef.current) {
         scannerRef.current.intensity = scenario.motion === 'inspect' ? 15 : 0;
      }

      // --- CHORÉGRAPHIES PROCÉDURALES (Actions détaillées) ---
      switch (scenario.motion) {
        case 'landing': {
          g.position.y = lerp(g.position.y, tgtY.current + Math.sin(t * 1.5) * 0.15, 0.05);
          g.rotation.z = lerp(g.rotation.z, Math.sin(t * 0.5) * 0.05, 0.05);
          break;
        }
        case 'inspect': {
          g.position.z = lerp(g.position.z, 3.5, 0.03); 
          if (scannerRef.current) {
             scannerTarget.position.set(mouseX * 2, mouseY * 2 - 2, 4);
          }
          break;
        }
        case 'combat_dance': {
          g.position.z = lerp(g.position.z, 0, 0.05);
          g.position.x = lerp(g.position.x, Math.sin(t * 1.5) * 2, 0.05);
          g.rotation.z = lerp(g.rotation.z, -Math.PI / 2, 0.08); 
          g.rotation.y = lerp(g.rotation.y, manualRot.current.y, 0.1);
          g.rotation.x = lerp(g.rotation.x, Math.sin(t * 2) * 0.2 + manualRot.current.x, 0.08); 
          break;
        }
        case 'dash': {
          g.position.z = lerp(g.position.z, 0, 0.05);
          g.position.y = lerp(g.position.y, tgtY.current, 0.1);
          const dashCycle = t % 3.5;
          if (dashCycle < 0.1 && glitchTime.current <= 0) {
             glitchTime.current = 0.5;
             g.position.x = -4; 
          } else {
             g.position.x = lerp(g.position.x, tgtX.current + 1, 0.02); 
          }
          break;
        }
        case 'gravity_defy': {
          const runX = Math.sin(t * 0.8) * 4.5;
          g.position.x = lerp(g.position.x, runX, 0.1);
          g.position.y = lerp(g.position.y, tgtY.current, 0.1);
          g.position.z = lerp(g.position.z, 0, 0.1);
          g.rotation.z = lerp(g.rotation.z, Math.PI, 0.1); 
          const runDir = Math.cos(t * 0.8);
          const baseRotY = runDir > 0 ? -Math.PI / 2 : Math.PI / 2;
          g.rotation.y = lerp(g.rotation.y, baseRotY + manualRot.current.y, 0.1);
          g.rotation.x = lerp(g.rotation.x, manualRot.current.x, 0.1);
          break;
        }
        case 'sit_stealth': {
          g.position.z = lerp(g.position.z, -3, 0.03); 
          g.position.y = lerp(g.position.y, tgtY.current - 0.4, 0.05); 
          g.rotation.x = lerp(g.rotation.x, -0.1, 0.05);
          materials.forEach(mat => {
             mat.wireframe = true;
             mat.opacity = lerp(mat.opacity, 0.15, 0.05);
             mat.emissiveIntensity = lerp(mat.emissiveIntensity, 0.0, 0.05);
          });
          break;
        }
        case 'transmit': {
          g.position.z = lerp(g.position.z, 1, 0.05);
          g.position.y = lerp(g.position.y, tgtY.current + 0.5 + Math.sin(t * 2) * 0.1, 0.05);
          g.rotation.x = lerp(g.rotation.x, -0.1, 0.05); 
          break;
        }
      }
      
      if (!['inspect', 'sit_stealth', 'combat_dance', 'transmit'].includes(scenario.motion)) {
         g.position.z = lerp(g.position.z, 0, 0.05);
      }
    }
  });

  return (
    <group ref={grp}>
      <group ref={meshGroup}>
        {/* Le modèle "Soldier" utilisé comme un Robot */}
        <primitive object={clone} scale={1.3} />
        
        {/* Hitbox invisible pour optimiser le raycasting */}
        <mesh ref={hitboxRef} position={[0, 1, 0]} visible={false}>
           <capsuleGeometry args={[0.7, 1.5, 4, 8]} />
           <meshBasicMaterial />
        </mesh>
        
        <primitive object={scannerTarget} />
        <spotLight 
          ref={scannerRef}
          position={[0, 1.2, 0.5]} 
          angle={0.5} 
          penumbra={0.8} 
          color="#00f0ff" 
          distance={15} 
          castShadow 
          target={scannerTarget}
        />

        {/* Trail effect */}
        { (scenario.motion === 'dash' || scenario.motion === 'gravity_defy' || scenario.motion === 'combat_dance') && (
           <Trail width={1.5} length={8} color={new THREE.Color("#00f0ff")} attenuation={(t) => t * t}>
             <mesh position={[0, 1, -0.2]}>
               <sphereGeometry args={[0.1]} />
               <meshBasicMaterial opacity={0} transparent />
             </mesh>
           </Trail>
        )}
      </group>

      <directionalLight position={[0, 5, 2]} intensity={3.5} color="#00f0ff" />
      <directionalLight position={[0, 0, 5]} intensity={1.5} color="#ffffff" />
      <pointLight position={[0, 1, 3]} intensity={3} color="#ffb703" distance={8} />
      <pointLight position={[-2, 2, -2]} intensity={2} color="#002244" distance={10} />
    </group>
  );
}

function useActiveSection() {
  const [active, setActive] = useState('hero');
  useEffect(() => {
    const obs: IntersectionObserver[] = [];
    SECTIONS.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      const o = new IntersectionObserver(
        ([e]) => { if (e.isIntersecting) setActive(id); },
        { threshold: 0.35 }
      );
      o.observe(el);
      obs.push(o);
    });
    return () => obs.forEach(o => o.disconnect());
  }, []);
  return active;
}

export function SpatialAnomaly() {
  const section = useActiveSection();
  const scenario = SCENARIOS[section] ?? SCENARIOS.hero;

  return (
    <div
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 25 }}
    >
      <Canvas
        style={{ pointerEvents: 'none' }}
        camera={{ position: [0, 0, 9], fov: 50 }}
        shadows
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.5,
        }}
      >
        <ambientLight intensity={0.8} />
        <Suspense fallback={null}>
          <CinematicRobot scenario={scenario} />
        </Suspense>
      </Canvas>
    </div>
  );
}
