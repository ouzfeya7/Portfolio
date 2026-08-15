import { useMemo, useRef, useEffect, useState, Suspense } from 'react';
import { useGithub, DEVICON_MAPPING } from '../hooks/useGithub';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, useGLTF, useAnimations } from '@react-three/drei';
import * as THREE from 'three';

// Preload robot model
const SOLDIER_URL = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/models/gltf/Soldier.glb';
useGLTF.preload(SOLDIER_URL);

const defaultSkillsData = [
  { name: 'React', icon: 'devicon-react-original colored' },
  { name: 'TypeScript', icon: 'devicon-typescript-plain colored' },
  { name: 'Java', icon: 'devicon-java-plain colored' },
  { name: 'Spring Boot', icon: 'devicon-spring-plain colored' },
  { name: 'Tailwind', icon: 'devicon-tailwindcss-original colored' },
  { name: 'Docker', icon: 'devicon-docker-plain colored' },
  { name: 'MySQL', icon: 'devicon-mysql-plain colored' },
  { name: 'PHP', icon: 'devicon-php-plain colored' },
  { name: 'Python', icon: 'devicon-python-plain colored' },
  { name: 'JavaScript', icon: 'devicon-javascript-plain colored' },
  { name: 'Git', icon: 'devicon-git-plain colored' },
  { name: 'GitHub', icon: 'devicon-github-original colored' },
  { name: 'HTML5', icon: 'devicon-html5-plain colored' },
  { name: 'CSS3', icon: 'devicon-css3-plain colored' },
  { name: 'Oracle', icon: 'devicon-oracle-original colored' },
  { name: 'Jest', icon: 'devicon-jest-plain colored' },
  { name: 'Linux', icon: 'devicon-linux-plain colored' },
  { name: 'PostgreSQL', icon: 'devicon-postgresql-plain colored' },
  { name: 'C', icon: 'devicon-c-plain colored' },
  { name: 'Pandas', icon: 'devicon-pandas-original colored' },
];

const RADIUS = 2.8;
const AUTO_X = 0.0008;
const AUTO_Y = 0.003;

export function fibonacciSphere(n: number, r: number): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  const phi = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    // Distribution uniforme sur toute la sphère pour avoir des distances strictement égales
    const y = 1 - (i / (n - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const theta = phi * i;
    pts.push(new THREE.Vector3(Math.cos(theta) * rad * r, y * r, Math.sin(theta) * rad * r));
  }
  return pts;
}

// ─── Shared state: which skill index the robot is currently touching (-1 = none)
const activeSkillRef = { current: -1 };

// ─── Geodesic sphere ──────────────────────────────────────────────────────────
function GeodesicMesh() {
  const matRef = useRef<THREE.LineBasicMaterial>(null!);

  const { edges, dotGeo } = useMemo(() => {
    const base = new THREE.IcosahedronGeometry(RADIUS, 4);
    const edges = new THREE.EdgesGeometry(base);
    base.dispose();
    const dotGeo = new THREE.BufferGeometry();
    const posArr = edges.attributes.position.array as Float32Array;
    dotGeo.setAttribute('position', new THREE.BufferAttribute(posArr.slice(), 3));
    return { edges, dotGeo };
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (matRef.current) matRef.current.opacity = 0.30 + Math.sin(t * 0.7) * 0.06;
  });

  return (
    <group>
      {/* Dark inner fill — makes the inside of the globe look deep */}
      <mesh>
        <sphereGeometry args={[RADIUS * 0.99, 48, 48]} />
        <meshBasicMaterial
          color="#050a10"
          transparent
          opacity={0.72}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Glassy front surface with specular */}
      <mesh>
        <sphereGeometry args={[RADIUS * 0.995, 64, 64]} />
        <meshPhongMaterial
          color="#030810"
          emissive="#00f0ff"
          emissiveIntensity={0.04}
          specular="#ffffff"
          shininess={160}
          transparent
          opacity={0.12}
          side={THREE.FrontSide}
          depthWrite={false}
        />
      </mesh>

      {/* Atmosphere outer rim */}
      <mesh>
        <sphereGeometry args={[RADIUS * 1.07, 32, 32]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={0.022} side={THREE.BackSide} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial ref={matRef} color="#00f0ff" transparent opacity={0.32} />
      </lineSegments>
      <points geometry={dotGeo}>
        <pointsMaterial color="#00f0ff" size={0.03} transparent opacity={0.55} sizeAttenuation />
      </points>
    </group>
  );
}

// ─── Skill icon — robot-touch effect only (no hover) ─────────────────────────
function SkillIcon({ position, skill, index }: { position: THREE.Vector3; skill: { name: string; icon: string }; index: number }) {
  const ref = useRef<THREE.Group>(null!);
  const { camera } = useThree();
  const [robotTouching, setRobotTouching] = useState(false);
  const depthRef = useRef(0);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const world = new THREE.Vector3();
    ref.current.getWorldPosition(world);
    const camDir = camera.position.clone().normalize();
    const dot = world.clone().normalize().dot(camDir);
    depthRef.current = dot;

    const isActive = activeSkillRef.current === index;

    // Pulsing scale when robot is touching
    const t = clock.getElapsedTime();
    const pulse = isActive ? 1 + Math.sin(t * 6) * 0.06 : 1;
    const baseScale = THREE.MathUtils.mapLinear(dot, -1, 1, 0.6, 1.6);
    const activeBoost = isActive ? 1.4 : 1.0;
    ref.current.quaternion.copy(camera.quaternion);
    ref.current.scale.setScalar(baseScale * activeBoost * pulse);

    // Sync robotTouching state
    if (isActive && !robotTouching) setRobotTouching(true);
    else if (!isActive && robotTouching) setRobotTouching(false);
  });

  const depth = depthRef.current;
  // Les icônes à l'avant ont une opacité élevée, celles à l'arrière s'estompent nettement pour éviter le fouillis visuel
  const opacity = robotTouching ? 1 : depth > 0 ? THREE.MathUtils.mapLinear(depth, 0, 1, 0.85, 1) : THREE.MathUtils.mapLinear(depth, -1, 0, 0.1, 0.85);
  const isActive = robotTouching;

  return (
    <group ref={ref} position={position}>
      <Html
        center
        distanceFactor={8}
        style={{ pointerEvents: 'none', userSelect: 'none' }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '4px',
            opacity: Math.max(0, opacity),
            filter: isActive
              ? 'drop-shadow(0 0 22px rgba(0, 240, 255, 1)) drop-shadow(0 0 8px #fff)'
              : 'drop-shadow(0 2px 6px rgba(0, 0, 0, 0.95)) drop-shadow(0 0 10px rgba(255, 255, 255, 0.2))',
            transform: isActive ? 'translateY(-6px)' : 'none',
            transition: 'filter 0.3s, transform 0.3s, opacity 0.15s',
            cursor: 'default',
            position: 'relative',
          }}
        >
          <i
            className={skill.icon}
            style={{
              fontSize: isActive ? '50px' : '38px',
              display: 'block',
              transition: 'font-size 0.3s',
            }}
          />
          <span
            style={{
              fontSize: isActive ? '12px' : '11px',
              color: isActive ? '#00f0ff' : '#ffffff',
              fontFamily: 'system-ui, -apple-system, sans-serif',
              whiteSpace: 'nowrap',
              lineHeight: 1.2,
              fontWeight: isActive ? 700 : 600,
              letterSpacing: '0.03em',
              textShadow: isActive
                ? '0 0 14px #00f0ff, 0 0 28px #00f0ff, 0 1px 2px rgba(0,0,0,0.9)'
                : '0 1px 4px rgba(0, 0, 0, 1), 0 0 10px rgba(0, 0, 0, 0.9)',
              transition: 'all 0.3s',
            }}
          >
            {skill.name}
          </span>
        </div>
      </Html>
    </group>
  );
}

import { SkeletonUtils } from 'three-stdlib';

// ─── Precompute skill positions on the sphere surface ─────────────────────────
// These are shared with Scene (same fibonacciSphere call with same args)


// ─── Robot running FROM technology TO technology ───────────────────────────────
function GlobeRunner({ positions }: { positions: THREE.Vector3[] }) {
  const grp = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(SOLDIER_URL);
  const clone = useMemo(() => SkeletonUtils.clone(scene), [scene]);
  const { actions } = useAnimations(animations, grp);

  // Navigation state
  const currentPosRef = useRef<THREE.Vector3>(positions[0].clone().normalize().multiplyScalar(RADIUS + 0.05));
  const targetIdxRef  = useRef(1);
  const pauseTimerRef = useRef(0);
  const isPausedRef   = useRef(false);

  // Smooth quaternion for orientation
  const smoothQuatRef = useRef(new THREE.Quaternion());
  const tmpQuat       = useMemo(() => new THREE.Quaternion(), []);

  useEffect(() => {
    clone.traverse(c => {
      if (c instanceof THREE.Mesh && c.material) {
        const originalMat = Array.isArray(c.material) ? c.material[0] : c.material;
        const mat = originalMat.clone() as THREE.MeshStandardMaterial;
        mat.metalness = 0.6;
        mat.roughness = 0.4;
        mat.emissive = new THREE.Color("#000000");
        mat.emissiveIntensity = 0;
        mat.needsUpdate = true;
        c.material = mat;
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    // Start running — we ONLY ever use Run, frozen via timeScale when paused
    actions['Run']?.play();
  }, [clone, actions]);

  // Helper: pick a nearby target (one of the 5 closest, excluding current)
  const pickNearbyTarget = (currentIdx: number): number => {
    const curNorm = positions[currentIdx].clone().normalize();
    const scored = positions
      .map((pos, i) => ({ i, dist: curNorm.angleTo(pos.clone().normalize()) }))
      .filter(({ i }) => i !== currentIdx)
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 5);
    return scored[Math.floor(Math.random() * scored.length)].i;
  };

  useFrame((_, delta) => {
    if (!grp.current) return;

    const R = RADIUS + 0.05;
    const ARRIVAL_THRESHOLD = 0.012; // très proche de l'icône avant activation
    const PAUSE_DURATION    = 2.5;   // secondes d'arrêt à chaque tech
    const MOVE_SPEED        = 0.55;  // vitesse angulaire (rad/sec)

    const targetPos = positions[targetIdxRef.current].clone().normalize().multiplyScalar(R);
    const curNorm   = currentPosRef.current.clone().normalize();
    const tgtNorm   = targetPos.clone().normalize();

    if (isPausedRef.current) {
      // ── PAUSED: freeze Run animation in place (arms stay down, no T-pose) ──
      actions['Run']?.setEffectiveTimeScale(0);
      pauseTimerRef.current -= delta;

      if (pauseTimerRef.current <= 0) {
        isPausedRef.current    = false;
        activeSkillRef.current = -1;
        targetIdxRef.current   = pickNearbyTarget(targetIdxRef.current);
        actions['Run']?.setEffectiveTimeScale(1); // resume running
      }
    } else {
      // ── RUNNING toward target ──
      const angularDist = curNorm.angleTo(tgtNorm);

      if (angularDist < ARRIVAL_THRESHOLD) {
        currentPosRef.current.copy(targetPos);
        isPausedRef.current   = true;
        pauseTimerRef.current = PAUSE_DURATION;
        activeSkillRef.current = targetIdxRef.current;
      } else {
        const step = Math.min(MOVE_SPEED * delta, angularDist);
        const t    = step / angularDist;
        const newDir = curNorm.clone().lerp(tgtNorm, t).normalize();
        currentPosRef.current.copy(newDir.multiplyScalar(R));
      }
    }

    // Position
    grp.current.position.copy(currentPosRef.current);

    // ── Orientation: feet on sphere, facing travel direction ──
    const up = currentPosRef.current.clone().normalize();

    let forward: THREE.Vector3;
    if (!isPausedRef.current) {
      const toTarget = targetPos.clone().sub(currentPosRef.current);
      const radial   = up.clone().multiplyScalar(toTarget.dot(up));
      forward = toTarget.sub(radial).normalize();
      if (forward.lengthSq() < 0.001) forward = new THREE.Vector3(1, 0, 0);
    } else {
      forward = (grp.current.userData.lastForward as THREE.Vector3) ?? new THREE.Vector3(1, 0, 0);
    }

    grp.current.userData.lastForward = forward.clone();

    const right            = new THREE.Vector3().crossVectors(up, forward).normalize();
    const correctedForward = new THREE.Vector3().crossVectors(right, up).normalize();
    const rotMatrix        = new THREE.Matrix4().makeBasis(right, up, correctedForward);
    tmpQuat.setFromRotationMatrix(rotMatrix);

    smoothQuatRef.current.slerp(tmpQuat, 0.12);
    grp.current.quaternion.copy(smoothQuatRef.current);

    // Slight forward lean for running feel
    if (!isPausedRef.current) {
      grp.current.rotateX(-0.15);
    }
  });

  return (
    <group ref={grp}>
      <primitive object={clone} scale={0.5} />

      {/* Warm natural lighting rig that follows the robot */}
      <directionalLight position={[0, 2, 1]} intensity={3} color="#ffffff" />
      <pointLight position={[0, 1, 0.5]} intensity={2} color="#ffeedd" distance={5} />
      <pointLight position={[-0.3, 0.5, -0.3]} intensity={1} color="#aaccff" distance={3} />
    </group>
  );
}

// ─── Scene: always-spinning + drag override ───────────────────────────────────
function Scene({ skillsData, positions, dragRef, velRef, rotDelta }: {
  skillsData: any[];
  positions: THREE.Vector3[];
  dragRef: React.MutableRefObject<{ active: boolean; lastX: number; lastY: number }>;
  velRef: React.MutableRefObject<{ x: number; y: number }>;
  rotDelta: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const groupRef = useRef<THREE.Group>(null!);

  useFrame(() => {
    if (!groupRef.current) return;

    if (!dragRef.current.active) {
      // Smoothly converge velocity back to the auto-spin target
      velRef.current.x += (AUTO_X - velRef.current.x) * 0.02;
      velRef.current.y += (AUTO_Y - velRef.current.y) * 0.02;
      groupRef.current.rotation.x += velRef.current.x;
      groupRef.current.rotation.y += velRef.current.y;
    } else {
      // Direct 1:1 finger tracking
      groupRef.current.rotation.x += rotDelta.current.x;
      groupRef.current.rotation.y += rotDelta.current.y;
      rotDelta.current.x = 0;
      rotDelta.current.y = 0;
    }
  });

  return (
    <>
      {/* Rotating globe + skills + robot (tout tourne ensemble en synchronisation parfaite) */}
      <group ref={groupRef}>
        <GeodesicMesh />
        {positions.map((pos, i) => (
          <SkillIcon key={i} index={i} position={pos} skill={skillsData[i]} />
        ))}
        <Suspense fallback={null}>
          <GlobeRunner positions={positions} />
        </Suspense>
      </group>
    </>
  );
}

// ─── Globe drag handler (scoped to the canvas div only) ───────────────────────
function useGlobeDrag() {
  const velRef  = useRef({ x: AUTO_X, y: AUTO_Y });
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 });
  const rotDelta = useRef({ x: 0, y: 0 });
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    const onDown = (e: PointerEvent) => {
      e.preventDefault();
      dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
      el.setPointerCapture(e.pointerId);
    };

    const onMove = (e: PointerEvent) => {
      if (!dragRef.current.active) return;
      e.preventDefault();
      const dx = (e.clientX - dragRef.current.lastX) * 0.005;
      const dy = (e.clientY - dragRef.current.lastY) * 0.005;
      
      rotDelta.current.y += dx;
      rotDelta.current.x += dy;
      
      // Update velocity for inertia when releasing
      velRef.current.y = dx;
      velRef.current.x = dy;

      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
    };

    const onUp = () => { dragRef.current.active = false; };

    el.addEventListener('pointerdown',   onDown,  { passive: false });
    el.addEventListener('pointermove',   onMove,  { passive: false });
    el.addEventListener('pointerup',     onUp);
    el.addEventListener('pointercancel', onUp);

    return () => {
      el.removeEventListener('pointerdown',   onDown);
      el.removeEventListener('pointermove',   onMove);
      el.removeEventListener('pointerup',     onUp);
      el.removeEventListener('pointercancel', onUp);
    };
  }, []);

  return { wrapRef, dragRef, velRef, rotDelta };
}

// ─── Main export ──────────────────────────────────────────────────────────────
export function Globe() {
  const { topLanguages } = useGithub();
  const { wrapRef, dragRef, velRef, rotDelta } = useGlobeDrag();

  const combinedSkillsData = useMemo(() => {
    const base = [...defaultSkillsData];
    const currentNames = new Set(base.map(s => s.name.toLowerCase()));
    
    topLanguages.forEach(lang => {
      if (!currentNames.has(lang.toLowerCase())) {
        base.push({ 
          name: lang, 
          icon: DEVICON_MAPPING[lang] || 'devicon-github-original colored' 
        });
        currentNames.add(lang.toLowerCase());
      }
    });
    
    return base;
  }, [topLanguages]);

  const positions = useMemo(() => fibonacciSphere(combinedSkillsData.length, RADIUS), [combinedSkillsData.length]);

  return (
    <div
      ref={wrapRef}
      style={{ width: '100%', height: '100%', position: 'relative', overflow: 'visible', touchAction: 'none', userSelect: 'none' }}
      className="cursor-grab active:cursor-grabbing"
    >
      <Canvas
        camera={{ position: [0, 0, 9.2], fov: 44 }}
        style={{ background: 'transparent', overflow: 'visible' }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.65} />
        <directionalLight position={[4, 6, 4]} intensity={1.5} color="#ffffff" />
        <directionalLight position={[0, -5, 5]} intensity={1.5} color="#ffffff" />
        <pointLight position={[5, 3, 5]} intensity={1.0} color="#00f0ff" distance={15} />
        <pointLight position={[-5, -4, 5]} intensity={0.8} color="#60a5fa" distance={15} />
        <Scene skillsData={combinedSkillsData} positions={positions} dragRef={dragRef} velRef={velRef} rotDelta={rotDelta} />
      </Canvas>
    </div>
  );
}