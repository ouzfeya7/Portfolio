import { useMemo, useRef, useEffect, useState, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, useGLTF, useAnimations } from '@react-three/drei';
import * as THREE from 'three';

// Preload robot model
const SOLDIER_URL = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/models/gltf/Soldier.glb';
useGLTF.preload(SOLDIER_URL);

const skillsData = [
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

function fibonacciSphere(n: number, r: number): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  const phi = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const theta = phi * i;
    pts.push(new THREE.Vector3(Math.cos(theta) * rad * r, y * r, Math.sin(theta) * rad * r));
  }
  return pts;
}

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
          emissive="#f97316"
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
        <meshBasicMaterial color="#f97316" transparent opacity={0.022} side={THREE.BackSide} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial ref={matRef} color="#f97316" transparent opacity={0.32} />
      </lineSegments>
      <points geometry={dotGeo}>
        <pointsMaterial color="#fb923c" size={0.03} transparent opacity={0.55} sizeAttenuation />
      </points>
    </group>
  );
}

// ─── Skill icon with hover effects ───────────────────────────────────────────
function SkillIcon({ position, skill }: { position: THREE.Vector3; skill: typeof skillsData[0] }) {
  const ref = useRef<THREE.Group>(null!);
  const { camera } = useThree();
  const [hovered, setHovered] = useState(false);
  const depthRef = useRef(0);

  useFrame(() => {
    if (!ref.current) return;
    const world = new THREE.Vector3();
    ref.current.getWorldPosition(world);
    const camDir = camera.position.clone().normalize();
    const dot = world.clone().normalize().dot(camDir);
    depthRef.current = dot;
    const baseScale = THREE.MathUtils.mapLinear(dot, -1, 1, 0.55, 1.8);
    ref.current.quaternion.copy(camera.quaternion);
    ref.current.scale.setScalar(hovered ? baseScale * 1.3 : baseScale);
  });

  const depth = depthRef.current;
  const opacity = THREE.MathUtils.mapLinear(depth, -1, 1, 0.25, 1);
  const isBack = depth < -0.15;

  return (
    <group ref={ref} position={position}>
      <Html
        center
        distanceFactor={8}
        style={{ pointerEvents: isBack ? 'none' : 'auto', userSelect: 'none' }}
      >
        <div
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px',
            opacity: Math.max(0, opacity),
            filter: hovered
              ? 'drop-shadow(0 0 14px rgba(249,115,22,1)) drop-shadow(0 0 4px #fff8)'
              : 'drop-shadow(0 0 5px rgba(249,115,22,0.3))',
            transform: hovered ? 'translateY(-4px) scale(1.05)' : 'none',
            transition: 'filter 0.2s, transform 0.2s, opacity 0.15s',
            cursor: hovered ? 'pointer' : 'grab',
            position: 'relative',
          }}
        >
          <i className={skill.icon} style={{ fontSize: '40px', display: 'block' }} />
          <span style={{
            fontSize: '10px',
            color: hovered ? '#fff' : '#d1d5db',
            fontFamily: 'monospace',
            whiteSpace: 'nowrap',
            lineHeight: 1,
            fontWeight: hovered ? 700 : 400,
            textShadow: hovered ? '0 0 10px #f97316' : '0 0 6px rgba(249,115,22,0.4)',
            transition: 'all 0.2s',
          }}>
            {skill.name}
          </span>

          {/* Tooltip */}
          {hovered && (
            <div style={{
              position: 'absolute',
              bottom: '110%',
              left: '50%',
              transform: 'translateX(-50%)',
              background: 'rgba(15,15,15,0.95)',
              border: '1px solid rgba(249,115,22,0.5)',
              borderRadius: '6px',
              padding: '3px 10px',
              fontSize: '11px',
              color: '#f97316',
              fontFamily: 'monospace',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              boxShadow: '0 0 16px rgba(249,115,22,0.25)',
              zIndex: 100,
            }}>
              {skill.name}
            </div>
          )}
        </div>
      </Html>
    </group>
  );
}

import { SkeletonUtils } from 'three-stdlib';

// ─── Robot running AROUND the globe surface ───────────────────────────────────
function GlobeRunner() {
  const grp = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(SOLDIER_URL);
  const clone = useMemo(() => SkeletonUtils.clone(scene), [scene]);
  const { actions } = useAnimations(animations, grp);

  const angleRef = useRef(0);

  useEffect(() => {
    clone.traverse(c => {
      if (c instanceof THREE.Mesh && c.material) {
        // Clone material to avoid affecting other instances
        c.material = c.material.clone();
        c.material.metalness = 0.3;
        c.material.roughness = 0.6;
        c.material.envMapIntensity = 1.5;
        c.material.needsUpdate = true;
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    actions['Run']?.play();
  }, [clone, actions]);

  // Détection des os pour baisser les bras
  const armBones = useMemo(() => {
    let leftUpperArm: THREE.Bone | null = null;
    let rightUpperArm: THREE.Bone | null = null;
    clone.traverse((object) => {
      if (object instanceof THREE.Bone) {
        if (object.name === 'UpperArm.L') leftUpperArm = object;
        if (object.name === 'UpperArm.R') rightUpperArm = object;
      }
    });
    return { leftUpperArm, rightUpperArm };
  }, [clone]);

  useFrame((state, delta) => {
    if (!grp.current) return;

    const t = state.clock.getElapsedTime();

    // Orbit
    const SPEED = 0.5;
    angleRef.current += delta * SPEED;
    const a = angleRef.current;

    const TILT = 0.5;
    const R = RADIUS + 0.05;

    const x = R * Math.sin(a);
    const y = R * Math.sin(TILT) * Math.cos(a);
    const z = R * Math.cos(TILT) * Math.cos(a);

    grp.current.position.set(x, y, z);

    // Orientation
    const normal = new THREE.Vector3(x, y, z).normalize();
    const tx = R * Math.cos(a);
    const ty = -R * Math.sin(TILT) * Math.sin(a);
    const tz = -R * Math.cos(TILT) * Math.sin(a);
    const tangent = new THREE.Vector3(tx, ty, tz).normalize();

    const up = normal;
    const forward = tangent.clone().negate();
    const right = new THREE.Vector3().crossVectors(up, forward).normalize();
    forward.crossVectors(right, up).normalize();

    const m = new THREE.Matrix4().makeBasis(right, up, forward);
    grp.current.quaternion.setFromRotationMatrix(m);
    grp.current.rotateX(-0.15);

    // Baisser les bras (shoulderRotation)
    const shoulderRotation = 1.15;
    const breathing = Math.sin(t * 1.5) * 0.02;
    const boneSpeed = 0.1;
    if (armBones.leftUpperArm) {
      armBones.leftUpperArm.rotation.z = THREE.MathUtils.lerp(armBones.leftUpperArm.rotation.z, shoulderRotation + breathing, boneSpeed);
      armBones.leftUpperArm.rotation.x = THREE.MathUtils.lerp(armBones.leftUpperArm.rotation.x, 0.15, boneSpeed);
    }
    if (armBones.rightUpperArm) {
      armBones.rightUpperArm.rotation.z = THREE.MathUtils.lerp(armBones.rightUpperArm.rotation.z, -shoulderRotation - breathing, boneSpeed);
      armBones.rightUpperArm.rotation.x = THREE.MathUtils.lerp(armBones.rightUpperArm.rotation.x, 0.15, boneSpeed);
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
function Scene() {
  const groupRef = useRef<THREE.Group>(null!);
  // velRef holds current rotational velocity
  const velRef = useRef({ x: AUTO_X, y: AUTO_Y });
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 });

  const positions = useMemo(() => fibonacciSphere(skillsData.length, RADIUS), []);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
    };
    const onMove = (e: PointerEvent) => {
      if (!dragRef.current.active) return;
      const dx = (e.clientX - dragRef.current.lastX) * 0.007;
      const dy = (e.clientY - dragRef.current.lastY) * 0.007;
      velRef.current.y = dx;
      velRef.current.x = dy;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
    };
    const onUp = () => { dragRef.current.active = false; };

    // Touch
    const onTouchStart = (e: TouchEvent) => {
      dragRef.current = { active: true, lastX: e.touches[0].clientX, lastY: e.touches[0].clientY };
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!dragRef.current.active) return;
      e.preventDefault();
      const dx = (e.touches[0].clientX - dragRef.current.lastX) * 0.007;
      const dy = (e.touches[0].clientY - dragRef.current.lastY) * 0.007;
      velRef.current.y = dx;
      velRef.current.x = dy;
      dragRef.current.lastX = e.touches[0].clientX;
      dragRef.current.lastY = e.touches[0].clientY;
    };
    const onTouchEnd = () => { dragRef.current.active = false; };

    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('touchstart', onTouchStart, { passive: false });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, []);

  useFrame(() => {
    if (!groupRef.current) return;

    if (!dragRef.current.active) {
      // Smoothly converge velocity back to the auto-spin target
      velRef.current.x += (AUTO_X - velRef.current.x) * 0.02;
      velRef.current.y += (AUTO_Y - velRef.current.y) * 0.02;
    }

    groupRef.current.rotation.x += velRef.current.x;
    groupRef.current.rotation.y += velRef.current.y;
  });

  return (
    <>
      {/* Rotating globe + skills */}
      <group ref={groupRef}>
        <GeodesicMesh />
        {positions.map((pos, i) => (
          <SkillIcon key={i} position={pos} skill={skillsData[i]} />
        ))}
      </group>
      {/* Robot stays fixed on top, NOT inside the rotating group */}
      <Suspense fallback={null}>
        <GlobeRunner />
      </Suspense>
    </>
  );
}

// ─── Main export ─────────────────────────────────────────────────────────────
export function Globe() {
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }} className="cursor-grab active:cursor-grabbing">
      <Canvas
        camera={{ position: [0, 0, 7.5], fov: 46 }}
        style={{ background: 'transparent' }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.25} />
        <directionalLight position={[4, 6, 4]} intensity={1.2} color="#ffffff" />
        <pointLight position={[5, 3, 5]} intensity={0.8} color="#f97316" distance={15} />
        <pointLight position={[-5, -4, -5]} intensity={0.35} color="#60a5fa" distance={15} />
        <Scene />
      </Canvas>

      {/* Drag hint */}
      <div style={{
        position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)',
        display: 'flex', alignItems: 'center', gap: '8px',
        padding: '5px 14px',
        background: 'rgba(13,13,13,0.7)',
        border: '1px solid rgba(249,115,22,0.2)',
        borderRadius: '20px',
        fontSize: '11px', color: '#6b7280', fontFamily: 'monospace',
        backdropFilter: 'blur(8px)',
        pointerEvents: 'none', userSelect: 'none',
      }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="12" x2="16" y2="14" />
        </svg>
        Drag to rotate · Hover to inspect
      </div>
    </div>
  );
}
