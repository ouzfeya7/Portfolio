import { useRef, Suspense, useEffect, useState, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, useAnimations, Trail } from '@react-three/drei';
import * as THREE from 'three';
import { SkeletonUtils } from 'three-stdlib';
import { Volume2, VolumeX, Bot, X, Mic, MicOff, Play, Footprints, ChevronsUp, Hand, RotateCcw } from 'lucide-react';
import { useRobotAudio } from '../hooks/useRobotAudio';

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

// On ramène exactement le même modèle que celui du globe !
const SOLDIER_URL = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/models/gltf/Soldier.glb';
useGLTF.preload(SOLDIER_URL);

const SECTIONS = ['hero','about','skills','experience','projects','blogs','contact'];

function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }

type Scenario = {
  x: number;     
  y: number;     
  rotY: number;  
  anim: string; 
  motion: 'landing' | 'inspect' | 'combat_dance' | 'dash' | 'gravity_defy' | 'sit_stealth' | 'transmit' | 'jump' | string;
};

// Scénarios desktop  – sur mobile toutes les X sont centrées à 0
const SCENARIOS: Record<string, Scenario> = {
  hero:       { x: 3.2,  y: -1.5, rotY: -0.4, anim: 'Idle', motion: 'landing'       },
  about:      { x: 0,    y: -1.8, rotY:  0,   anim: 'Walk', motion: 'inspect'       },
  skills:     { x: 0,    y: -1.0, rotY:  0,   anim: 'Run',  motion: 'combat_dance'  },
  experience: { x: 3.8,  y: -1.5, rotY: -1.5, anim: 'Run',  motion: 'dash'          },
  projects:   { x: 0,    y:  2.5, rotY: -Math.PI / 2, anim: 'Run', motion: 'gravity_defy' },
  blogs:      { x: -3.8, y: -1.5, rotY:  1.0, anim: 'Walk', motion: 'sit_stealth'  },
  contact:    { x: 3.2,  y: -1.8, rotY: -0.4, anim: 'Idle', motion: 'transmit'     },
};

// --- Caméra adaptative mobile / desktop ---
function MobileCameraSetup() {
  const { camera } = useThree();
  useEffect(() => {
    const apply = () => {
      const cam = camera as THREE.PerspectiveCamera;
      const isMobile = window.innerWidth < 768;
      const isTablet = window.innerWidth < 1024;
      cam.fov      = isMobile ? 72 : isTablet ? 60 : 50;
      cam.position.z = isMobile ? 5 : isTablet ? 7 : 9;
      cam.updateProjectionMatrix();
    };
    apply();
    window.addEventListener('resize', apply);
    return () => window.removeEventListener('resize', apply);
  }, [camera]);
  return null;
}

export const joystickRef = { current: { x: 0, y: 0, active: false } };

// ─── COMPOSANT ANALOGIQUE (JOYSTICK) ─────────────────────────────────────────
function VirtualJoystick() {
  const baseRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const base = baseRef.current;
    const stick = stickRef.current;
    if (!base || !stick) return;

    let isDragging = false;
    const maxDist = 30; // Rayon max du joystick (px)

    const updateStick = (clientX: number, clientY: number) => {
      const rect = base.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      let dx = clientX - centerX;
      let dy = clientY - centerY;
      const dist = Math.hypot(dx, dy);

      if (dist > maxDist) {
        dx = (dx / dist) * maxDist;
        dy = (dy / dist) * maxDist;
      }

      stick.style.transform = `translate(${dx}px, ${dy}px)`;
      
      joystickRef.current = {
        x: dx / maxDist,
        y: dy / maxDist,
        active: true,
      };
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      setActive(true);
      base.setPointerCapture(e.pointerId);
      updateStick(e.clientX, e.clientY);
      e.preventDefault();
      e.stopPropagation();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      updateStick(e.clientX, e.clientY);
      e.preventDefault();
      e.stopPropagation();
    };

    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      setActive(false);
      base.releasePointerCapture(e.pointerId);
      stick.style.transform = `translate(0px, 0px)`;
      joystickRef.current = { x: 0, y: 0, active: false };
    };

    base.addEventListener('pointerdown', onPointerDown);
    base.addEventListener('pointermove', onPointerMove);
    base.addEventListener('pointerup', onPointerUp);
    base.addEventListener('pointercancel', onPointerUp);

    return () => {
      base.removeEventListener('pointerdown', onPointerDown);
      base.removeEventListener('pointermove', onPointerMove);
      base.removeEventListener('pointerup', onPointerUp);
      base.removeEventListener('pointercancel', onPointerUp);
    };
  }, []);

  return (
    <div 
      style={{
        position: 'absolute',
        // Right side, thumb zone, above mobile nav bar (~64px) + some breathing room
        bottom: '80px',
        right: '16px',
        width: '80px',
        height: '80px',
        borderRadius: '50%',
        background: 'rgba(0, 10, 20, 0.55)',
        border: '1.5px solid rgba(0, 240, 255, 0.35)',
        boxShadow: active ? '0 0 20px rgba(0,240,255,0.5)' : '0 4px 16px rgba(0,0,0,0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        touchAction: 'none',
        zIndex: 1000,
        opacity: active ? 1 : 0.65,
        transition: 'opacity 0.2s, box-shadow 0.2s',
        pointerEvents: 'auto',
        backdropFilter: 'blur(8px)',
      }}
      ref={baseRef}
    >
      {/* Cross guide lines */}
      <div style={{ position: 'absolute', width: '60%', height: '1px', background: 'rgba(0,240,255,0.15)' }} />
      <div style={{ position: 'absolute', width: '1px', height: '60%', background: 'rgba(0,240,255,0.15)' }} />
      <div 
        ref={stickRef}
        style={{
          width: '38px',
          height: '38px',
          borderRadius: '50%',
          background: 'radial-gradient(circle at 35% 35%, rgba(0,240,255,0.9), rgba(0,120,200,0.6))',
          boxShadow: '0 0 12px rgba(0,240,255,0.7), inset 0 1px 2px rgba(255,255,255,0.3)',
          pointerEvents: 'none',
          transition: active ? 'none' : 'transform 0.25s cubic-bezier(0.2,0.8,0.2,1)',
        }}
      />
    </div>
  );
}

function CinematicRobot({ scenario, audio, activePose }: { scenario: Scenario, audio: ReturnType<typeof useRobotAudio>, activePose: (PoseTarget & { label: string; emoji: string }) | null }) {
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
  
  // Physique du saut
  const jumpActive  = useRef(false);
  const jumpVelocityY = useRef(0);
  const jumpBaseY   = useRef(scenario.y);
  const prevMotion  = useRef('');
  
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 });
  const manualRot = useRef({ x: 0, y: 0 });
  const manualPos = useRef({ x: 0, y: 0 });
  const isManuallyPositioned = useRef(false);
  
  const glitchTime = useRef(0);
  const scannerRef = useRef<THREE.SpotLight>(null);
  const scannerTarget = useMemo(() => new THREE.Object3D(), []);
  // Temps écoulé depuis l'entrée dans la section courante (pour anims d'entrée)
  const sectionEntryTime = useRef(0);
  const prevMotionRef = useRef<string>(scenario.motion);
  const spinAngle = useRef(0); // Angle de rotation accumulé pour les pirouettes


  // ── Audio sync v3 : phase-based step detection (robuste) ──────────────
  // Utilise la phase normalisée (0.0→1.0) du cycle d'animation
  // Phase 0 = pied droit impact, Phase 1 = pied gauche impact
  const lastPhase    = useRef(-1);
  const lastStepMs   = useRef(0);

  // Détection de TOUS les os utiles (bras + pieds pour l'audio)
  const armBones = useMemo(() => {
    let leftUpperArm: THREE.Bone | null = null;
    let rightUpperArm: THREE.Bone | null = null;
    let leftForeArm: THREE.Bone | null = null;
    let rightForeArm: THREE.Bone | null = null;
    let leftUpperLeg: THREE.Bone | null = null;
    let rightUpperLeg: THREE.Bone | null = null;
    let leftLowerLeg: THREE.Bone | null = null;
    let rightLowerLeg: THREE.Bone | null = null;
    let headBone: THREE.Bone | null = null;
    clone.traverse((object) => {
      if (object instanceof THREE.Bone) {
        if (object.name === 'UpperArm.L') leftUpperArm = object;
        if (object.name === 'UpperArm.R') rightUpperArm = object;
        if (object.name === 'LowerArm.L') leftForeArm = object;
        if (object.name === 'LowerArm.R') rightForeArm = object;
        if (object.name === 'UpperLeg.L') leftUpperLeg = object;
        if (object.name === 'UpperLeg.R') rightUpperLeg = object;
        if (object.name === 'LowerLeg.L') leftLowerLeg = object;
        if (object.name === 'LowerLeg.R') rightLowerLeg = object;
        if (object.name === 'Head') headBone = object;
      }
    });
    return { leftUpperArm, rightUpperArm, leftForeArm, rightForeArm, leftUpperLeg, rightUpperLeg, leftLowerLeg, rightLowerLeg, headBone };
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
    
    // Le soldat a 'Idle', 'Walk', 'Run'
    const animToPlay = actions[scenario.anim] ? scenario.anim : 'Idle';
    const nextAction = actions[animToPlay];
    const prevAction = actions[curAnim.current];
    
    if (!nextAction) return;

    if (animToPlay !== curAnim.current) {
      // --- Transition vers une nouvelle animation ---
      if (prevAction && prevAction !== nextAction) {
        prevAction.fadeOut(0.4);
      }
      nextAction.reset().fadeIn(0.4).play();
      curAnim.current = animToPlay;
    } else if (!nextAction.isRunning()) {
      // --- Même animation mais elle s'est arrêtée (T-pose) : redémarrer ---
      nextAction.reset().fadeIn(0.2).play();
    }
    
    // Gérer la marche arrière
    if (scenario.motion === 'walk_back' && animToPlay === 'Walk') {
       nextAction.timeScale = -1;
       if (nextAction.time === 0) nextAction.time = nextAction.getClip().duration;
    } else {
       nextAction.timeScale = 1;
    }
  }, [scenario, actions]);

  // One-shot sounds (dash uniquement — jump/land sont déclenchés dans useFrame physique)
  useEffect(() => {
    if (scenario.motion === 'dash' && !audio.isMuted) {
      audio.playSound('dash');
    }
  }, [scenario.motion, audio]);

  // Écouteurs globaux pour permettre de manipuler le robot librement
  useEffect(() => {
    const activePointers = new Map<number, { x: number; y: number }>();
    let isOnRobot = false; // Le premier doigt est-il sur le robot ?

    const hitTest = (clientX: number, clientY: number) => {
      const nx = (clientX / window.innerWidth)  * 2 - 1;
      const ny = -(clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);

      // Assurer que la hitbox a ses matrices monde à jour avant le raycast
      if (hitboxRef.current) {
        hitboxRef.current.updateWorldMatrix(true, false);
        const hits = raycaster.intersectObject(hitboxRef.current, false);
        if (hits.length > 0) return true;
      }

      // Fallback : bounding-box screen-space autour de la position du robot
      if (grp.current) {
        const worldPos = new THREE.Vector3();
        grp.current.getWorldPosition(worldPos);
        const projected = worldPos.project(camera);
        const sx = (projected.x  + 1) / 2 * window.innerWidth;
        const sy = (-projected.y + 1) / 2 * window.innerHeight;
        const hitRadius = Math.min(window.innerWidth, window.innerHeight) * 0.18;
        const dist = Math.hypot(clientX - sx, clientY - sy);
        if (dist < hitRadius) return true;
      }

      return false;
    };

    const captureCurrentState = () => {
      if (!isManuallyPositioned.current) {
        isManuallyPositioned.current = true;
        manualPos.current.x = grp.current?.position.x ?? tgtX.current;
        manualPos.current.y = grp.current?.position.y ?? tgtY.current;
        manualRot.current.y = grp.current?.rotation.y ?? scenario.rotY;
        manualRot.current.x = grp.current?.rotation.x ?? 0;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      // Ne pas interférer avec les clics sur les boutons / liens
      if ((e.target as HTMLElement)?.closest('a, button, input')) return;

      const hit = hitTest(e.clientX, e.clientY);
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (hit) {
        isOnRobot = true;
        captureCurrentState();
        dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
        document.body.style.cursor = 'grabbing';
        // Sur mobile, bloquer le scroll dès qu'on touche le robot
        e.preventDefault();
      } else {
        // Pas sur le robot — scroll normal autorisé
        if (activePointers.size === 1) isOnRobot = false;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!activePointers.has(e.pointerId)) return;
      const prev = activePointers.get(e.pointerId)!;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (!isOnRobot || !dragRef.current.active) return;

      const pts = Array.from(activePointers.values());

      if (pts.length === 1) {
        // ── 1 doigt = ROTATION ─────────────────────────────────────────────
        const dx = e.clientX - prev.x;
        const dy = e.clientY - prev.y;
        manualRot.current.y += dx * 0.012;
        manualRot.current.x += dy * 0.012;
        e.preventDefault();
      } else if (pts.length >= 2) {
        // ── 2 doigts = TRANSLATION + PINCH (zoom) ─────────────────────────
        const [p0, p1] = pts;
        const cx = (p0.x + p1.x) / 2;
        const cy = (p0.y + p1.y) / 2;

        const dx = cx - dragRef.current.lastX;
        const dy = cy - dragRef.current.lastY;
        manualPos.current.x += dx * 0.012;
        manualPos.current.y -= dy * 0.012;

        // Pinch to scale
        const curDist  = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        const prevDist = (dragRef.current as any).prevPinchDist as number | undefined;
        if (prevDist && prevDist > 0) {
          const scaleDelta = curDist / prevDist;
          if (meshGroup.current) {
            const s = meshGroup.current.scale;
            const ns = Math.max(0.4, Math.min(3.0, s.x * scaleDelta));
            meshGroup.current.scale.set(ns, ns, ns);
          }
        }
        (dragRef.current as any).prevPinchDist = curDist;

        dragRef.current.lastX = cx;
        dragRef.current.lastY = cy;
        e.preventDefault();
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size === 0) {
        dragRef.current.active = false;
        isOnRobot = false;
        (dragRef.current as any).prevPinchDist = undefined;
        document.body.style.cursor = '';
      } else if (activePointers.size === 1) {
        // Repasse en mode 1 doigt — recalibrer le point de référence
        const [remaining] = activePointers.values();
        dragRef.current.lastX = remaining.x;
        dragRef.current.lastY = remaining.y;
      }
    };

    // Double-tap sur le robot = réinitialisation de la position
    let lastTap = 0;
    const onTouchEnd = (e: TouchEvent) => {
      const now = Date.now();
      if (now - lastTap < 350 && e.changedTouches.length === 1) {
        const t = e.changedTouches[0];
        if (hitTest(t.clientX, t.clientY)) {
          isManuallyPositioned.current = false;
          manualPos.current = { x: 0, y: 0 };
          manualRot.current = { x: 0, y: 0 };
          if (meshGroup.current) meshGroup.current.scale.set(1, 1, 1);
        }
      }
      lastTap = now;
    };

    // Double-clic souris = réinitialisation
    const onDblClick = (e: MouseEvent) => {
      if (hitTest(e.clientX, e.clientY)) {
        isManuallyPositioned.current = false;
        manualPos.current = { x: 0, y: 0 };
        manualRot.current = { x: 0, y: 0 };
        if (meshGroup.current) meshGroup.current.scale.set(1, 1, 1);
      }
    };

    // Molette souris sur le robot = rotation horizontale
    const onWheel = (e: WheelEvent) => {
      if ('ontouchstart' in window) return;
      if (hitTest(e.clientX, e.clientY)) {
        e.preventDefault();
        captureCurrentState();
        manualRot.current.y += e.deltaX * 0.005;
        manualRot.current.x += e.deltaY * 0.005;
      }
    };

    const onContextMenu = (e: MouseEvent) => {
      if (hitTest(e.clientX, e.clientY)) e.preventDefault();
    };

    window.addEventListener('pointerdown',   onPointerDown,  { passive: false });
    window.addEventListener('pointermove',   onPointerMove,  { passive: false });
    window.addEventListener('pointerup',     onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('touchend',      onTouchEnd);
    window.addEventListener('dblclick',      onDblClick);
    window.addEventListener('wheel',         onWheel, { passive: false });
    window.addEventListener('contextmenu',   onContextMenu);

    return () => {
      window.removeEventListener('pointerdown',   onPointerDown);
      window.removeEventListener('pointermove',   onPointerMove);
      window.removeEventListener('pointerup',     onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('touchend',      onTouchEnd);
      window.removeEventListener('dblclick',      onDblClick);
      window.removeEventListener('wheel',         onWheel);
      window.removeEventListener('contextmenu',   onContextMenu);
      document.body.style.touchAction = 'pan-y';
    };
  }, [camera, raycaster]);




  // Initialisation : s'assurer que toutes les animations bouclent et que Idle joue
  useEffect(() => {
    if (!actions) return;
    // Forcer le loop infini sur toutes les animations pour éviter qu'elles s'arrêtent
    Object.values(actions).forEach(action => {
      if (action) {
        action.setLoop(THREE.LoopRepeat, Infinity);
        action.clampWhenFinished = false;
      }
    });
    // Démarrer Idle par défaut
    if (actions['Idle'] && curAnim.current === 'Idle') {
      actions['Idle'].play();
    }
  }, [actions]);

  // Chien de garde : vérifie chaque seconde que l'animation courante tourne bien
  useEffect(() => {
    const watchdog = setInterval(() => {
      const current = actions[curAnim.current];
      if (current && !current.isRunning()) {
        console.warn('[Robot] Animation stoppée détectée, redémarrage...');
        current.reset().fadeIn(0.2).play();
      }
    }, 1000);
    return () => clearInterval(watchdog);
  }, [actions]);

  useFrame((state, delta) => {
    if (!grp.current || !meshGroup.current) return;
    const t = state.clock.elapsedTime;
    const g = grp.current; 
    const m = meshGroup.current;

    // ═══ SYNC AUDIO v3 : Phase-based step detection (AAA quality) ════════════
    // Méthode : on normalise le temps d'animation en phase (0.0→1.0),
    // puis on divise en 2 zones (pied droit=0, pied gauche=1).
    // Quand la phase change ET que le poids effectif de l'animation > 0.5
    // (= ignore les fades entrants/sortants), on déclenche un pas.
    // Guards :
    //  - effectiveWeight > 0.5 → ignore les transitions fadeIn/fadeOut
    //  - cooldown 120ms → impossible de double-trigger
    //  - alternance L/R automatique
    //  - vélocité adaptative basée sur le timeScale réel
    const isWalkAnim = curAnim.current === 'Walk';
    const isRunAnim  = curAnim.current === 'Run';

    if ((isWalkAnim || isRunAnim) && !audio.isMuted) {
      const action = actions[curAnim.current];

      if (action && action.isRunning() && action.getEffectiveWeight() > 0.5) {
        const clipDuration = action.getClip().duration;
        // Phase normalisée 0.0→1.0 dans le cycle courant
        const normalizedTime = (action.time % clipDuration) / clipDuration;
        // Divise en 2 zones : phase 0 (0.0→0.5) et phase 1 (0.5→1.0)
        const currentPhase = normalizedTime < 0.5 ? 0 : 1;

        if (currentPhase !== lastPhase.current) {
          const nowMs = performance.now();
          // Cooldown anti-double-trigger (120ms minimum entre deux pas)
          if (nowMs - lastStepMs.current > 120) {
            lastPhase.current = currentPhase;
            lastStepMs.current = nowMs;

            const stepType = isRunAnim ? 'run' : 'walk';
            const foot = currentPhase === 0 ? 'right' : 'left';
            // Vélocité = timeScale normalisé (1.0 = normal, >1 = rapide)
            const velocity = Math.min(1, action.getEffectiveTimeScale() * (isRunAnim ? 0.8 : 0.65));

            audio.triggerStep(stepType, foot, velocity);
          }
        }
      }
    }
    // ═══ FIN SYNC AUDIO v3 ══════════════════════════════════════════════════

    // --- INTERACTIVITÉ INTUITIVE (Regarde la souris) ---
    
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

    // --- PHYSIQUE DU SAUT ---
    // Détection du déclenchement : motion passe à 'jump'
    if (scenario.motion === 'jump' && prevMotion.current !== 'jump' && !jumpActive.current) {
      jumpActive.current   = true;
      jumpBaseY.current    = tgtY.current; // Sol = position Y de la section
      jumpVelocityY.current = 9;           // Vitesse initiale en unités/s
      audio.playSound('jump');
    }
    prevMotion.current = scenario.motion;

    if (jumpActive.current) {
      // Gravité (en unités/s²)
      jumpVelocityY.current -= 24 * delta;
      g.position.y += jumpVelocityY.current * delta;
      g.position.z  = lerp(g.position.z, 0.3, 0.12);

      // Inclinaison : penché en avant en montant, droit en descendant
      const lean = jumpVelocityY.current > 0 ? -0.35 : 0.15;
      g.rotation.x = lerp(g.rotation.x, lean + manualRot.current.x, 0.18);

      // Atterrissage
      if (g.position.y <= jumpBaseY.current && jumpVelocityY.current < 0) {
        g.position.y           = jumpBaseY.current;
        jumpActive.current     = false;
        jumpVelocityY.current  = 0;
        // Effet squish à l'atterrissage
        m.scale.set(1.15, 0.78, 1.15);
        audio.playSound('land');
      }
    }

    // Récupération du squish en douceur
    if (m.scale.y < 0.999) {
      m.scale.y = lerp(m.scale.y, 1, 0.14);
      m.scale.x = lerp(m.scale.x, 1, 0.14);
      m.scale.z = lerp(m.scale.z, 1, 0.14);
    }

    // ─── Joystick Move Logic ─────────────────────────────────────────
    if (joystickRef.current.active) {
      isManuallyPositioned.current = true;
      const speed = isRunAnim ? 3.0 : 1.5;
      manualPos.current.x += joystickRef.current.x * speed * delta;
      // Inverser Y car le joystick vers le haut = Y négatif, mais 3D vers le haut = Y positif
      manualPos.current.y -= joystickRef.current.y * speed * delta;
    }

    // --- POSITIONS (ignorer Y si on est en saut physique) ---
    if (scenario.motion !== 'dash' && scenario.motion !== 'gravity_defy' && !jumpActive.current) {
       if (isManuallyPositioned.current) {
          g.position.x = lerp(g.position.x, manualPos.current.x, 0.15);
          // Tiny float even when manually positioned so it feels alive
          g.position.y = lerp(g.position.y, manualPos.current.y + Math.sin(t * 2.5) * 0.02, 0.15);
       } else {
          g.position.x = lerp(g.position.x, tgtX.current + manualPos.current.x, 0.04);
          // Graceful floating idle animation
          g.position.y = lerp(g.position.y, tgtY.current + manualPos.current.y + Math.sin(t * 2) * 0.08, 0.04);
       }
    }
    
    // Décroissance douce de la manipulation si on ne clique plus (effet ressort élastique)
    // Ne s'applique que si le robot n'a pas été figé manuellement (double-clic)
    if (!dragRef.current.active && !joystickRef.current.active && !isManuallyPositioned.current) {
       manualRot.current.x = lerp(manualRot.current.x, 0, 0.03);
       manualRot.current.y = lerp(manualRot.current.y, 0, 0.03);
       manualPos.current.x = lerp(manualPos.current.x, 0, 0.02);
       manualPos.current.y = lerp(manualPos.current.y, 0, 0.02);
    }
    
    // --- RÉALISME : Respiration et micro-mouvements ---
    const breathing = Math.sin(t * 1.5) * 0.02;
    const shoulderRotation = 1.15; // Bras détendus, légèrement vers le bas

    // Appliquer l'abaissement des bras uniquement en Idle, avec un lerp doux
    // pour éviter le saut visuel lors des transitions depuis Walk/Run
    if (curAnim.current === 'Idle') {
      const boneSpeed = 0.06; // Vitesse de transition douce (évite le T-pose soudain)
      if (armBones.leftUpperArm) {
          const bone = armBones.leftUpperArm as THREE.Bone;
          bone.rotation.z = lerp(bone.rotation.z, shoulderRotation + breathing, boneSpeed);
          bone.rotation.x = lerp(bone.rotation.x, 0.15, boneSpeed);
      }
      if (armBones.rightUpperArm) {
          const bone = armBones.rightUpperArm as THREE.Bone;
          bone.rotation.z = lerp(bone.rotation.z, -shoulderRotation - breathing, boneSpeed);
          bone.rotation.x = lerp(bone.rotation.x, 0.15, boneSpeed);
      }
      if (armBones.leftForeArm) {
          const bone = armBones.leftForeArm as THREE.Bone;
          bone.rotation.z = lerp(bone.rotation.z, 0.1, boneSpeed);
          bone.rotation.x = lerp(bone.rotation.x, 0.1, boneSpeed);
      }
      if (armBones.rightForeArm) {
          const bone = armBones.rightForeArm as THREE.Bone;
          bone.rotation.z = lerp(bone.rotation.z, -0.1, boneSpeed);
          bone.rotation.x = lerp(bone.rotation.x, 0.1, boneSpeed);
      }
      if (armBones.headBone && !dragRef.current.active) {
        const bone = armBones.headBone as THREE.Bone;
        bone.rotation.y = lerp(bone.rotation.y, Math.sin(t * 0.8) * 0.15, 0.05);
        bone.rotation.x = lerp(bone.rotation.x, Math.cos(t * 1.2) * 0.08, 0.05);
      }
    }
    
    const finalRotY = lookTargetX + manualRot.current.y;
    const finalRotX = lookTargetY + manualRot.current.x;

    if (isManuallyPositioned.current) {
      // S'il est manipulé manuellement, on bypass les chorégraphies
      g.rotation.y = lerp(g.rotation.y, finalRotY, 0.15);
      g.rotation.x = lerp(g.rotation.x, finalRotX, 0.15);
      g.rotation.z = lerp(g.rotation.z, 0, 0.15);
      g.position.z = lerp(g.position.z, 0, 0.15);
      
      // On garde quand même l'effet du scanner si on est dans about
      if (scannerRef.current) {
         scannerRef.current.intensity = scenario.motion === 'inspect' ? 15 : 0;
      }
    } else {
      // ── Détection d'entrée dans une nouvelle section ─────────────────────
      if (scenario.motion !== prevMotionRef.current) {
        prevMotionRef.current = scenario.motion;
        sectionEntryTime.current = t;
        spinAngle.current = g.rotation.z;
      }
      const et = t - sectionEntryTime.current;
      const entryProgress = Math.min(et / 2.0, 1);
      const loopT = Math.max(et - 2.0, 0);

      // Echelle des mouvements pour garder le robot à l'écran sur mobile
      const isMobile = window.innerWidth < 768;
      const driftScale = isMobile ? 0.35 : 1.0;

      // Dérive de base : lente, organique, presque imperceptible — comme une respiration
      const baseDriftX = Math.sin(t * 0.18) * 0.10 * driftScale;
      const baseDriftY = Math.cos(t * 0.27) * 0.05;

      if (scannerRef.current) {
        scannerRef.current.intensity = scenario.motion === 'inspect' ? 18 : 0;
      }

      // ════════════════════════════════════════════════════════════════════
      // ██████  ACROBATIES SPECTACULAIRES DE GYMNASTE PAR SECTION  █████████
      // ════════════════════════════════════════════════════════════════════
      switch (scenario.motion) {

        // ── HERO : Entrée majestueuse depuis le ciel → flottement noble ──────
        case 'landing': {
          if (entryProgress < 1) {
            // Chute élégante avec accélération naturelle
            const fallEase = 1 - Math.pow(1 - entryProgress, 3);
            g.position.y = lerp(g.position.y, tgtY.current + 8 * (1 - fallEase), 0.06);
            g.rotation.x = lerp(g.rotation.x, (1 - entryProgress) * -0.6, 0.06);
            g.rotation.z = lerp(g.rotation.z, (1 - entryProgress) * 0.3, 0.05);
            materials.forEach(mat => { mat.emissiveIntensity = lerp(mat.emissiveIntensity, (1 - entryProgress) * 1.2, 0.06); });
          } else {
            // Dérive ample et ondulante — comme une méduse dans l'espace
            const driftX = Math.sin(loopT * 0.45) * 1.8 * driftScale
                         + Math.sin(loopT * 0.17) * 0.8 * driftScale;
            const driftY = Math.sin(loopT * 0.6) * 0.18 + Math.cos(loopT * 0.35) * 0.09;
            g.position.x = lerp(g.position.x, tgtX.current + driftX + baseDriftX, 0.025);
            g.position.y = lerp(g.position.y, tgtY.current + driftY + baseDriftY, 0.025);
            // Inclinaison gracieuse qui suit le déplacement
            g.rotation.z = lerp(g.rotation.z, Math.sin(loopT * 0.45) * 0.12, 0.03);
            g.rotation.y = lerp(g.rotation.y, scenario.rotY + state.pointer.x * 0.9 + manualRot.current.y, 0.04);
            g.rotation.x = lerp(g.rotation.x, -state.pointer.y * 0.35 + Math.sin(loopT * 0.3) * 0.08 + manualRot.current.x, 0.04);
            materials.forEach(mat => { mat.emissiveIntensity = lerp(mat.emissiveIntensity, 0.04 + Math.abs(Math.sin(loopT * 1.2)) * 0.06, 0.03); });
          }
          break;
        }

        // ── ABOUT : Entrée fluide → promenade poétique en 8, regard interactif ──
        case 'inspect': {
          if (entryProgress < 1) {
            // Montée douce depuis le bas avec fade-in
            g.position.y = lerp(g.position.y, tgtY.current + 3 * (1 - entryProgress), 0.04);
            g.rotation.x = lerp(g.rotation.x, (1 - entryProgress) * 0.4, 0.04);
            g.position.z = lerp(g.position.z, 2.5 * entryProgress, 0.04);
          } else {
            // Figure en 8 douce composée de deux sinus déphasés
            const path8X = Math.sin(loopT * 0.5) * 1.6 * driftScale;
            const path8Y = Math.sin(loopT * 1.0) * 0.3;  // fréquence double = lemniscate
            g.position.z = lerp(g.position.z, 2.5, 0.025);
            g.position.x = lerp(g.position.x, tgtX.current + path8X + baseDriftX, 0.03);
            g.position.y = lerp(g.position.y, tgtY.current + path8Y + baseDriftY, 0.03);
            // Inclinaison latérale qui suit la courbe (comme un cycliste en virage)
            g.rotation.z = lerp(g.rotation.z, -Math.cos(loopT * 0.5) * 0.14, 0.03);
            g.rotation.y = lerp(g.rotation.y, finalRotY + Math.sin(loopT * 0.5) * 0.25, 0.04);
            g.rotation.x = lerp(g.rotation.x, Math.sin(loopT * 0.7) * 0.12 + finalRotX, 0.04);
            if (armBones.headBone) {
              const h = armBones.headBone as THREE.Bone;
              h.rotation.y = lerp(h.rotation.y, state.pointer.x * 0.65, 0.06);
              h.rotation.x = lerp(h.rotation.x, -state.pointer.y * 0.35 + 0.1, 0.06);
            }
            if (scannerRef.current) {
              scannerTarget.position.set(state.pointer.x * 4.5, state.pointer.y * 4.5 - 1, 5);
            }
            materials.forEach(mat => { mat.emissiveIntensity = lerp(mat.emissiveIntensity, 0.08 + Math.abs(Math.sin(loopT * 1.4)) * 0.08, 0.04); });
          }
          break;
        }

        // ── SKILLS : Chorégraphie acrobatique — spirale + grand jeté + retour doux ─
        case 'combat_dance': {
          // Vitesse de rotation rythmique et douce comme un toupie de ballet
          const targetWheelSpeed = entryProgress < 1 ? 3.5 : 1.8;
          spinAngle.current += delta * targetWheelSpeed;

          if (entryProgress < 1) {
            // Entrée spirale depuis le côté, décélération naturelle
            g.position.x = lerp(g.position.x, tgtX.current + Math.sin(spinAngle.current) * 2.5 * driftScale, 0.07);
            g.position.y = lerp(g.position.y, tgtY.current + Math.abs(Math.sin(spinAngle.current * 0.5)) * 1.5 * (1 - entryProgress), 0.06);
          } else {
            // Grand jeté : saut périodique toutes les 6s, avec montée et retombée naturelle
            const jetPhase = loopT % 6;
            const jumpH = (jetPhase > 2.0 && jetPhase < 4.5)
              ? Math.sin((jetPhase - 2.0) / 2.5 * Math.PI) * 1.8 : 0;
            
            // Dérive latérale comme un danseur qui trace de larges courbes élégantes
            const sweepX = Math.sin(loopT * 0.35) * 2.2 * driftScale
                         + Math.sin(loopT * 0.12) * 0.9 * driftScale;
            const sweepY = Math.cos(loopT * 0.55) * 0.22;

            g.position.x = lerp(g.position.x, tgtX.current + sweepX + baseDriftX, 0.035);
            g.position.y = lerp(g.position.y, tgtY.current + jumpH + sweepY + baseDriftY, 0.04);
          }

          // Profondeur rythmique mais douce
          g.position.z = lerp(g.position.z, Math.sin(loopT * 0.6) * 0.8, 0.03);
          
          // Rotation pirouette continue mais lente et gracieuse
          g.rotation.z = lerp(g.rotation.z, spinAngle.current, 0.07);
          
          // Body tilt suit la rotation avec délicatesse
          g.rotation.y = lerp(g.rotation.y, Math.cos(spinAngle.current * 0.4) * 0.5 + Math.sin(loopT * 0.4) * 0.3 + manualRot.current.y, 0.04);
          g.rotation.x = lerp(g.rotation.x, Math.sin(spinAngle.current * 0.6) * 0.25 + manualRot.current.x, 0.04);
          
          // Bras ouverts comme un danseur — amples et libres
          if (armBones.leftUpperArm) {
            const b = armBones.leftUpperArm as THREE.Bone;
            b.rotation.x = lerp(b.rotation.x, Math.sin(spinAngle.current) * 0.9, 0.06);
            b.rotation.z = lerp(b.rotation.z, 0.8 + Math.cos(spinAngle.current) * 0.4, 0.06);
          }
          if (armBones.rightUpperArm) {
            const b = armBones.rightUpperArm as THREE.Bone;
            b.rotation.x = lerp(b.rotation.x, -Math.sin(spinAngle.current) * 0.9, 0.06);
            b.rotation.z = lerp(b.rotation.z, -0.8 - Math.cos(spinAngle.current) * 0.4, 0.06);
          }
          materials.forEach(mat => {
            // Lueur pulsante rythmée sur les temps forts de la pirouette
            mat.emissiveIntensity = lerp(mat.emissiveIntensity, 0.15 + Math.abs(Math.sin(spinAngle.current * 1.5)) * 0.35, 0.05);
          });
          break;
        }

        // ── EXPERIENCE : Entrée en glissade → course fluide + inclinaison pilote ─
        case 'dash': {
          if (entryProgress < 1) {
            // Arrivée en glissade depuis la droite — décélération naturelle
            const slideEase = 1 - Math.pow(1 - entryProgress, 2);
            g.position.x = lerp(g.position.x, tgtX.current + (1 - slideEase) * 5 * driftScale, 0.05);
            g.rotation.x = lerp(g.rotation.x, -(1 - entryProgress) * 0.5, 0.05);
            g.position.y = lerp(g.position.y, tgtY.current + Math.sin(entryProgress * Math.PI) * 1.2, 0.05);
          } else {
            // Oscillation horizontale douce — comme un sprinter qui respire
            const runDriftX = Math.sin(loopT * 0.55) * 1.4 * driftScale;
            g.position.x = lerp(g.position.x, tgtX.current + runDriftX + baseDriftX, 0.025);
            g.position.y = lerp(g.position.y, tgtY.current + Math.abs(Math.sin(loopT * 0.9)) * 0.18 + baseDriftY, 0.03);
            // Inclinaison aérodynamique vers l'avant, qui s'inverse lors des changements de direction
            const lean = -0.35 + Math.cos(loopT * 0.55) * 0.15;
            g.rotation.x = lerp(g.rotation.x, lean + manualRot.current.x, 0.04);
            g.rotation.y = lerp(g.rotation.y, finalRotY + Math.sin(loopT * 0.55) * 0.35, 0.04);
            // Légère inclinaison latérale dans les virages
            g.rotation.z = lerp(g.rotation.z, -Math.cos(loopT * 0.55) * 0.12, 0.04);
          }
          g.position.z = lerp(g.position.z, 0, 0.04);
          // Bras en course : balancement naturel avant/arrière
          if (armBones.leftUpperArm) {
            const b = armBones.leftUpperArm as THREE.Bone;
            b.rotation.x = lerp(b.rotation.x, Math.sin(loopT * 3.5) * 0.8, 0.07);
            b.rotation.z = lerp(b.rotation.z, 0.3 + Math.cos(loopT * 1.5) * 0.2, 0.05);
          }
          if (armBones.rightUpperArm) {
            const b = armBones.rightUpperArm as THREE.Bone;
            b.rotation.x = lerp(b.rotation.x, -Math.sin(loopT * 3.5) * 0.8, 0.07);
            b.rotation.z = lerp(b.rotation.z, -0.3 - Math.cos(loopT * 1.5) * 0.2, 0.05);
          }
          materials.forEach(mat => {
            mat.emissiveIntensity = lerp(mat.emissiveIntensity, 0.1 + Math.abs(Math.sin(loopT * 2)) * 0.15, 0.05);
          });
          break;
        }

        // ── PROJECTS : Retournement anti-gravité doux → promenade au plafond ──
        case 'gravity_defy': {
          if (entryProgress < 1) {
            // Basculement progressif et doux vers l'état inversé
            spinAngle.current += delta * 2.5 * (1 - entryProgress * 0.7);
            g.rotation.z = lerp(g.rotation.z, spinAngle.current, 0.05);
            g.position.y = lerp(g.position.y, tgtY.current + (1 - entryProgress) * -3, 0.04);
          } else {
            // Course au plafond : ample, régulière, confiante
            const runX = Math.sin(loopT * 0.55) * 3.2 * driftScale;
            g.position.x = lerp(g.position.x, runX + baseDriftX, 0.03);
            // Légère oscillation verticale même au plafond — signe de vie
            g.position.y = lerp(g.position.y, tgtY.current + Math.sin(loopT * 1.1) * 0.14 + baseDriftY, 0.03);
            // Maintenir l'inversion à PI de façon stable et douce
            g.rotation.z = lerp(g.rotation.z, Math.PI, 0.03);
            // Regarder dans la direction du déplacement
            const dir = Math.cos(loopT * 0.55);
            const targetFacing = (dir > 0 ? -Math.PI / 2 : Math.PI / 2);
            g.rotation.y = lerp(g.rotation.y, targetFacing + manualRot.current.y, 0.04);
            // Micro-oscillation de la tête pour donner vie
            g.rotation.x = lerp(g.rotation.x, Math.sin(loopT * 1.1) * 0.08 + manualRot.current.x, 0.04);
          }
          g.position.z = lerp(g.position.z, 0, 0.04);
          materials.forEach(mat => { mat.emissiveIntensity = lerp(mat.emissiveIntensity, 0.12 + Math.abs(Math.sin(loopT * 1.8)) * 0.18, 0.04); });
          break;
        }

        // ── BLOGS : Apparition fantôme → déambulation furtive et mystérieuse ──
        case 'sit_stealth': {
          if (entryProgress < 1) {
            // Matérialisation progressive depuis le néant
            g.position.y = lerp(g.position.y, tgtY.current - 0.4, 0.03);
            g.rotation.z = lerp(g.rotation.z, 0, 0.04);
            g.position.x = lerp(g.position.x, tgtX.current, 0.03);
          } else {
            // Déambulation lente et envoûtante — patrouille d'un être fantomatique
            const ghostX = Math.sin(loopT * 0.28) * 1.6 * driftScale;
            const ghostY = Math.sin(loopT * 0.42) * 0.15 + Math.cos(loopT * 0.19) * 0.08;
            g.position.x = lerp(g.position.x, tgtX.current + ghostX + baseDriftX, 0.02);
            g.position.y = lerp(g.position.y, tgtY.current - 0.4 + ghostY + baseDriftY, 0.02);
            // Légère oscillation mystérieuse
            g.rotation.z = lerp(g.rotation.z, Math.sin(loopT * 0.28) * 0.1, 0.025);
            g.rotation.y = lerp(g.rotation.y, finalRotY + Math.sin(loopT * 0.4) * 0.35, 0.03);
            g.rotation.x = lerp(g.rotation.x, 0.08 + Math.sin(loopT * 0.22) * 0.06, 0.025);
            if (armBones.headBone) {
              const h = armBones.headBone as THREE.Bone;
              // Tête qui scrute lentement l'horizon — vigilance fantôme
              h.rotation.y = lerp(h.rotation.y, Math.sin(loopT * 0.35) * 0.7, 0.03);
              h.rotation.x = lerp(h.rotation.x, 0.12 + Math.cos(loopT * 0.5) * 0.06, 0.025);
            }
          }
          g.position.z = lerp(g.position.z, -1.5, 0.025);
          materials.forEach(mat => {
            mat.wireframe = true;
            // Opacité fantôme pulsante — comme une apparition
            const ghostOpacity = 0.08 + Math.abs(Math.sin(loopT * 1.4)) * 0.07;
            mat.opacity = lerp(mat.opacity, entryProgress * ghostOpacity, 0.03);
            mat.emissiveIntensity = lerp(mat.emissiveIntensity, 0.25 + Math.abs(Math.sin(loopT * 2.2)) * 0.35, 0.05);
          });
          break;
        }

        // ── CONTACT : Montée en lévitation douce → pose de transmission planétaire ─
        case 'transmit': {
          if (entryProgress < 1) {
            // Montée sereine depuis le bas — comme une ascension divine
            const riseEase = 1 - Math.pow(1 - entryProgress, 2.5);
            g.position.y = lerp(g.position.y, tgtY.current + 0.7 - (1 - riseEase) * 4, 0.04);
            // Légère rotation Y pour trouver sa place
            g.rotation.y = lerp(g.rotation.y, scenario.rotY, 0.04);
            materials.forEach(mat => { mat.emissiveIntensity = lerp(mat.emissiveIntensity, entryProgress * 1.2, 0.06); });
          } else {
            // Lévitation stable avec micro-oscillations poétiques
            const floatY = Math.sin(loopT * 0.7) * 0.12 + Math.cos(loopT * 0.45) * 0.06;
            const floatX = Math.sin(loopT * 0.35) * 0.5 * driftScale;
            g.position.y = lerp(g.position.y, tgtY.current + 0.7 + floatY + baseDriftY, 0.025);
            g.position.x = lerp(g.position.x, tgtX.current + floatX + baseDriftX, 0.025);
            g.rotation.y = lerp(g.rotation.y, scenario.rotY + state.pointer.x * 0.45 + Math.sin(loopT * 0.3) * 0.15 + manualRot.current.y, 0.03);
            g.rotation.z = lerp(g.rotation.z, Math.sin(loopT * 0.55) * 0.07, 0.025);
            g.rotation.x = lerp(g.rotation.x, -0.15 + Math.sin(loopT * 0.4) * 0.07, 0.025);
            // Lueur de transmission puissante mais fluide
            materials.forEach(mat => { mat.emissiveIntensity = lerp(mat.emissiveIntensity, 0.45 + Math.abs(Math.sin(loopT * 1.6)) * 0.4, 0.04); });
          }
          g.position.z = lerp(g.position.z, 1.5, 0.025);
          // Bras ouverts comme Iron Man — largeur maximale, légèrement vers le haut
          if (armBones.leftUpperArm) {
            const b = armBones.leftUpperArm as THREE.Bone;
            b.rotation.z = lerp(b.rotation.z, 1.45 + Math.sin(loopT * 1.5) * 0.08, 0.04);
            b.rotation.x = lerp(b.rotation.x, -0.2 + Math.cos(loopT * 1.1) * 0.06, 0.04);
          }
          if (armBones.rightUpperArm) {
            const b = armBones.rightUpperArm as THREE.Bone;
            b.rotation.z = lerp(b.rotation.z, -1.45 - Math.sin(loopT * 1.5) * 0.08, 0.04);
            b.rotation.x = lerp(b.rotation.x, -0.2 + Math.cos(loopT * 1.1) * 0.06, 0.04);
          }
          if (armBones.leftForeArm) {
            const b = armBones.leftForeArm as THREE.Bone;
            b.rotation.z = lerp(b.rotation.z, 0.25 + Math.sin(loopT * 2.2) * 0.06, 0.04);
          }
          if (armBones.rightForeArm) {
            const b = armBones.rightForeArm as THREE.Bone;
            b.rotation.z = lerp(b.rotation.z, -0.25 - Math.sin(loopT * 2.2) * 0.06, 0.04);
          }
          break;
        }

        case 'jump': { break; }
      }

      if (!['inspect', 'sit_stealth', 'combat_dance', 'transmit', 'jump', 'landing', 'dash', 'gravity_defy'].includes(scenario.motion)) {
        g.position.z = lerp(g.position.z, 0, 0.05);
      }
    }

    // ═══ APPLICATION DE LA POSE PROCÉDURALE (voix / texte) ═══════════════
    // Les poses sont appliquées EN PLUS des mouvements de section,
    // avec un lerp lent (0.04) pour une transition fluide et gracieuse.
    if (activePose) {
      const sp = 0.06; // vitesse de transition douce

      const applyPose = (b: THREE.Bone | THREE.Group, axes: {x?: number, y?: number, z?: number}) => {
         // Le mixer d'animation met à jour `quaternion` directement sans toucher à `rotation`.
         // Il faut synchroniser la rotation avant de la modifier.
         b.rotation.setFromQuaternion(b.quaternion);

         if (!b.userData.poseRot) b.userData.poseRot = { x: b.rotation.x, y: b.rotation.y, z: b.rotation.z };
         
         if (axes.x !== undefined) {
             b.userData.poseRot.x = lerp(b.userData.poseRot.x, axes.x, sp);
             b.rotation.x = b.userData.poseRot.x;
         } else {
             b.userData.poseRot.x = b.rotation.x; // suit l'animation si non forcé
         }
         
         if (axes.y !== undefined) {
             b.userData.poseRot.y = lerp(b.userData.poseRot.y, axes.y, sp);
             b.rotation.y = b.userData.poseRot.y;
         } else {
             b.userData.poseRot.y = b.rotation.y;
         }
         
         if (axes.z !== undefined) {
             b.userData.poseRot.z = lerp(b.userData.poseRot.z, axes.z, sp);
             b.rotation.z = b.userData.poseRot.z;
         } else {
             b.userData.poseRot.z = b.rotation.z;
         }
      };

      if (armBones.leftUpperArm) applyPose(armBones.leftUpperArm as THREE.Bone, activePose.leftUpperArm || {});
      if (armBones.leftForeArm) applyPose(armBones.leftForeArm as THREE.Bone, activePose.leftForeArm || {});
      if (armBones.rightUpperArm) applyPose(armBones.rightUpperArm as THREE.Bone, activePose.rightUpperArm || {});
      if (armBones.rightForeArm) applyPose(armBones.rightForeArm as THREE.Bone, activePose.rightForeArm || {});
      if (armBones.leftUpperLeg) applyPose(armBones.leftUpperLeg as THREE.Bone, activePose.leftUpperLeg || {});
      if (armBones.leftLowerLeg) applyPose(armBones.leftLowerLeg as THREE.Bone, activePose.leftLowerLeg || {});
      if (armBones.rightUpperLeg) applyPose(armBones.rightUpperLeg as THREE.Bone, activePose.rightUpperLeg || {});
      if (armBones.rightLowerLeg) applyPose(armBones.rightLowerLeg as THREE.Bone, activePose.rightLowerLeg || {});
      if (armBones.headBone) applyPose(armBones.headBone as THREE.Bone, activePose.head || {});
      
      // Corps (surcharge les rotations calculées par la chorégraphie)
      if (activePose.body) {
         applyPose(g, { x: activePose.body.rotX, y: activePose.body.rotY, z: activePose.body.rotZ });
      } else {
         g.userData.poseRot = null;
      }

      // Position spatiale (surcharge la position de chorégraphie)
      if (activePose.position) {
         if (!g.userData.posePos) g.userData.posePos = { x: g.position.x, y: g.position.y, z: g.position.z };
         if (activePose.position.x !== undefined) { g.userData.posePos.x = lerp(g.userData.posePos.x, activePose.position.x, sp); g.position.x = g.userData.posePos.x; }
         if (activePose.position.y !== undefined) { g.userData.posePos.y = lerp(g.userData.posePos.y, activePose.position.y, sp); g.position.y = g.userData.posePos.y; }
         if (activePose.position.z !== undefined) { g.userData.posePos.z = lerp(g.userData.posePos.z, activePose.position.z, sp); g.position.z = g.userData.posePos.z; }
      } else {
         g.userData.posePos = null;
      }
    } else {
       if (armBones.leftUpperArm) (armBones.leftUpperArm as THREE.Bone).userData.poseRot = null;
       if (armBones.leftForeArm) (armBones.leftForeArm as THREE.Bone).userData.poseRot = null;
       if (armBones.rightUpperArm) (armBones.rightUpperArm as THREE.Bone).userData.poseRot = null;
       if (armBones.rightForeArm) (armBones.rightForeArm as THREE.Bone).userData.poseRot = null;
       if (armBones.leftUpperLeg) (armBones.leftUpperLeg as THREE.Bone).userData.poseRot = null;
       if (armBones.leftLowerLeg) (armBones.leftLowerLeg as THREE.Bone).userData.poseRot = null;
       if (armBones.rightUpperLeg) (armBones.rightUpperLeg as THREE.Bone).userData.poseRot = null;
       if (armBones.rightLowerLeg) (armBones.rightLowerLeg as THREE.Bone).userData.poseRot = null;
       if (armBones.headBone) (armBones.headBone as THREE.Bone).userData.poseRot = null;
       g.userData.poseRot = null;
       g.userData.posePos = null;
    }
    // ═══ FIN APPLICATION POSE ═══════════════════════════════════════════════
  });

  return (
    <group ref={grp}>
      <group ref={meshGroup}>
        {/* Le modèle "Soldier" utilisé comme un Robot */}
        <primitive object={clone} scale={1.4} />
        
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

// ═══════════════════════════════════════════════════════════════════════
// ██  MOTEUR DE POSES PROCÉDURALES v3 — Contrôle osseux total  ████████
// ═══════════════════════════════════════════════════════════════════════

// Un PoseTarget définit la rotation cible de chaque os disponible
export type PoseTarget = {
  leftUpperArm?:  Partial<{ x: number; y: number; z: number }>;
  rightUpperArm?: Partial<{ x: number; y: number; z: number }>;
  leftForeArm?:   Partial<{ x: number; y: number; z: number }>;
  rightForeArm?:  Partial<{ x: number; y: number; z: number }>;
  leftUpperLeg?:  Partial<{ x: number; y: number; z: number }>;
  rightUpperLeg?: Partial<{ x: number; y: number; z: number }>;
  leftLowerLeg?:  Partial<{ x: number; y: number; z: number }>;
  rightLowerLeg?: Partial<{ x: number; y: number; z: number }>;
  head?:          Partial<{ x: number; y: number; z: number }>;
  body?:          Partial<{ rotY: number; rotX: number; rotZ: number }>;
  position?:      Partial<{ x: number; y: number; z: number }>;
};

// ── Bibliothèque de poses nommées ────────────────────────────────────────
const POSE_LIBRARY: Record<string, PoseTarget & { label: string; emoji: string }> = {

  // ── BRAS ─────────────────────────────────────────────────────────────
  bras_croises: {
    label: 'Bras croisés', emoji: '🤞',
    leftUpperArm:  { z: -1.1, x:  0.4 },
    rightUpperArm: { z:  1.1, x:  0.4 },
    leftForeArm:   { z: -0.9, x:  0.2 },
    rightForeArm:  { z:  0.9, x:  0.2 },
  },
  bras_ouverts: {
    label: 'Bras ouverts', emoji: '🤗',
    leftUpperArm:  { z:  1.5, x: -0.1 },
    rightUpperArm: { z: -1.5, x: -0.1 },
    leftForeArm:   { z:  0.3 },
    rightForeArm:  { z: -0.3 },
  },
  bras_leves: {
    label: 'Bras levés', emoji: '🙌',
    leftUpperArm:  { z:  1.5, x: -0.5 },
    rightUpperArm: { z: -1.5, x: -0.5 },
    leftForeArm:   { z:  0.1, x: -0.5 },
    rightForeArm:  { z: -0.1, x: -0.5 },
  },
  bras_bas: {
    label: 'Bras baissés', emoji: '🧍',
    leftUpperArm:  { z:  1.1, x:  0.15 },
    rightUpperArm: { z: -1.1, x:  0.15 },
    leftForeArm:   { z:  0.1 },
    rightForeArm:  { z: -0.1 },
  },
  main_droite_levee: {
    label: 'Main droite levée', emoji: '✋',
    rightUpperArm: { z: -1.5, x: -0.3 },
    rightForeArm:  { z: -0.1, x: -0.2 },
  },
  main_gauche_levee: {
    label: 'Main gauche levée', emoji: '🤚',
    leftUpperArm:  { z:  1.5, x: -0.3 },
    leftForeArm:   { z:  0.1, x: -0.2 },
  },
  pointer_droite: {
    label: 'Pointer à droite', emoji: '👉',
    rightUpperArm: { z: -0.1, x:  0.0 },
    rightForeArm:  { z: -0.1, x:  0.0 },
  },
  pointer_gauche: {
    label: 'Pointer à gauche', emoji: '👈',
    leftUpperArm:  { z:  0.1, x:  0.0 },
    leftForeArm:   { z:  0.1, x:  0.0 },
  },
  saluer: {
    label: 'Saluer (militaire)', emoji: '🫡',
    rightUpperArm: { z: -0.2, x: -0.1 },
    rightForeArm:  { z:  0.0, x: -1.3 },
  },
  coudes_hauts: {
    label: 'Coudes en haut', emoji: '💪',
    leftUpperArm:  { z:  1.2, x:  0.2 },
    rightUpperArm: { z: -1.2, x:  0.2 },
    leftForeArm:   { z:  0.0, x: -1.4 },
    rightForeArm:  { z:  0.0, x: -1.4 },
  },
  boxer: {
    label: 'Posture boxeur', emoji: '🥊',
    leftUpperArm:  { z:  0.5, x:  0.3, y: -0.3 },
    rightUpperArm: { z: -0.5, x:  0.3, y:  0.3 },
    leftForeArm:   { z:  0.1, x: -0.9 },
    rightForeArm:  { z: -0.1, x: -0.9 },
  },
  bras_devant: {
    label: 'Bras devant', emoji: '🧟',
    leftUpperArm:  { z:  0.1, x: -0.9 },
    rightUpperArm: { z: -0.1, x: -0.9 },
    leftForeArm:   { z:  0.0, x:  0.0 },
    rightForeArm:  { z:  0.0, x:  0.0 },
  },
  superman: {
    label: 'Pose Superman', emoji: '🦸',
    leftUpperArm:  { z:  1.5, x: -0.8 },
    rightUpperArm: { z: -1.5, x: -0.8 },
    leftForeArm:   { z:  0.0, x: -0.5 },
    rightForeArm:  { z:  0.0, x: -0.5 },
    body:          { rotX: -0.3 },
    position:      { z:  1.0 },
  },

  // ── TÊTE ─────────────────────────────────────────────────────────────
  tete_droite: {
    label: 'Tête à droite', emoji: '➡️',
    head: { y: -0.8 },
  },
  tete_gauche: {
    label: 'Tête à gauche', emoji: '⬅️',
    head: { y:  0.8 },
  },
  tete_haut: {
    label: 'Tête en haut', emoji: '⬆️',
    head: { x: -0.5 },
  },
  tete_bas: {
    label: 'Tête en bas', emoji: '⬇️',
    head: { x:  0.5 },
  },
  tete_centre: {
    label: 'Tête centrée', emoji: '😐',
    head: { x: 0, y: 0 },
  },

  // ── POSTURES CORPS ────────────────────────────────────────────────────
  profil_droit: {
    label: 'Vue de profil droit', emoji: '🔄',
    body: { rotY: -1.5708 },  // -90°
  },
  profil_gauche: {
    label: 'Vue de profil gauche', emoji: '🔃',
    body: { rotY:  1.5708 },  // +90°
  },
  dos: {
    label: 'Vue de dos', emoji: '🔙',
    body: { rotY: 3.1416 },   // 180°
  },
  face: {
    label: 'Vue de face', emoji: '😊',
    body: { rotY: 0 },
  },
  incliner_gauche: {
    label: 'Incliner à gauche', emoji: '↙️',
    body: { rotZ:  0.4 },
  },
  incliner_droite: {
    label: 'Incliner à droite', emoji: '↘️',
    body: { rotZ: -0.4 },
  },
  penche_avant: {
    label: 'Penché en avant', emoji: '🙇',
    body: { rotX:  0.5 },
    head: { x: -0.4 },
  },
  penche_arriere: {
    label: 'Penché en arrière', emoji: '🏋️',
    body: { rotX: -0.4 },
  },

  // ── POSITIONS SPATIALES ───────────────────────────────────────────────
  gauche: {
    label: 'Aller à gauche', emoji: '⬅️',
    position: { x: -3.5 },
  },
  droite: {
    label: 'Aller à droite', emoji: '➡️',
    position: { x:  3.5 },
  },
  centre: {
    label: 'Aller au centre', emoji: '⚫',
    position: { x: 0, y: -1.0 },
  },
  haut: {
    label: 'Monter', emoji: '⬆️',
    position: { y:  1.5 },
  },
  bas: {
    label: 'Descendre', emoji: '⬇️',
    position: { y: -2.0 },
  },
  avancer: {
    label: 'Avancer (Z)', emoji: '🫸',
    position: { z:  3.0 },
  },
  reculer: {
    label: 'Reculer (Z)', emoji: '🫷',
    position: { z: -2.0 },
  },

  // ── GESTES EXPRESSIFS ─────────────────────────────────────────────────
  victoire: {
    label: 'Victoire', emoji: '🏆',
    leftUpperArm:  { z:  1.4, x: -0.6 },
    rightUpperArm: { z: -1.4, x: -0.6 },
    leftForeArm:   { z:  0.2, x: -0.3 },
    rightForeArm:  { z: -0.2, x: -0.3 },
    head:          { x: -0.3 },
  },
  danse: {
    label: 'Posture danse', emoji: '💃',
    leftUpperArm:  { z:  1.3, x: -0.2, y:  0.5 },
    rightUpperArm: { z: -0.4, x:  0.1, y: -0.3 },
    leftForeArm:   { z:  0.3, x:  0.2 },
    rightForeArm:  { z: -0.6 },
    body:          { rotZ: -0.15, rotY: -0.3 },
  },
  mediter: {
    label: 'Méditer', emoji: '🧘',
    leftUpperArm:  { z:  0.8, x:  0.5 },
    rightUpperArm: { z: -0.8, x:  0.5 },
    leftForeArm:   { z:  0.0, x:  0.8 },
    rightForeArm:  { z:  0.0, x:  0.8 },
    head:          { x: -0.2 },
    body:          { rotX: 0.1 },
  },
  croix: {
    label: 'En croix', emoji: '✝️',
    leftUpperArm:  { z:  1.57, x:  0.0 },
    rightUpperArm: { z: -1.57, x:  0.0 },
    leftForeArm:   { z:  0.0, x:  0.0 },
    rightForeArm:  { z:  0.0, x:  0.0 },
  },
  poing_leve: {
    label: 'Poing levé', emoji: '✊',
    rightUpperArm: { z: -1.4, x: -0.4 },
    rightForeArm:  { z: -0.2, x: -0.6 },
  },
  applaudir: {
    label: 'Applaudir', emoji: '👏',
    leftUpperArm:  { z:  0.2, x: -0.8 },
    rightUpperArm: { z: -0.2, x: -0.8 },
    leftForeArm:   { z:  0.0, x:  0.0 },
    rightForeArm:  { z:  0.0, x:  0.0 },
  },
  prier: {
    label: 'Prier / Mains jointes', emoji: '🙏',
    leftUpperArm:  { z:  0.2, x: -0.8 },
    rightUpperArm: { z: -0.2, x: -0.8 },
    leftForeArm:   { z:  0.2, x: -0.2 },
    rightForeArm:  { z: -0.2, x: -0.2 },
  },
  garde_a_vous: {
    label: 'Garde à vous', emoji: '💂',
    leftUpperArm:  { z:  1.1, x:  0.0 },
    rightUpperArm: { z: -1.1, x:  0.0 },
    leftForeArm:   { z:  0.0, x:  0.0 },
    rightForeArm:  { z:  0.0, x:  0.0 },
    head:          { x: 0, y: 0 },
    body:          { rotX: 0, rotY: 0, rotZ: 0 },
  },
  
  // ── PIEDS ET JAMBES ───────────────────────────────────────────────────
  jambe_gauche_levee: {
    label: 'Jambe gauche levée', emoji: '🦵',
    leftUpperLeg: { x: -1.2 },
    leftLowerLeg: { x: 0.8 },
    body: { rotX: 0.1 },
  },
  jambe_droite_levee: {
    label: 'Jambe droite levée', emoji: '🦵',
    rightUpperLeg: { x: -1.2 },
    rightLowerLeg: { x: 0.8 },
    body: { rotX: 0.1 },
  },
  grand_ecart: {
    label: 'Grand écart', emoji: '🤸',
    leftUpperLeg: { z: 1.5, x: 0 },
    rightUpperLeg: { z: -1.5, x: 0 },
    leftUpperArm: { z: 1.5 },
    rightUpperArm: { z: -1.5 },
    position: { y: -2.0 }, 
  },
  se_coucher: {
    label: 'Allongé sur le dos', emoji: '🛌',
    body: { rotX: -1.57, rotY: 0, rotZ: 0 },
    position: { y: -2.3 },
    leftUpperArm:  { z: 0.2, x: 0.1 },
    rightUpperArm: { z: -0.2, x: 0.1 },
  },
};

// ── Moteur NLP : table de mapping phrase → pose ────────────────────────
// Chaque clé est une expression régulière, la valeur est un identifiant de pose
const NLP_POSE_RULES: Array<{ pattern: RegExp; pose: string }> = [
  // BRAS
  { pattern: /bras?.*(crois|croix|ferm|pli|repli|seal)/, pose: 'bras_croises' },
  { pattern: /croise.*(bras|mains)/, pose: 'bras_croises' },
  { pattern: /bras?.*(ouvert|ecart|etend|large|cote|cotes)/, pose: 'bras_ouverts' },
  { pattern: /ouvre.*(bras|mains)/, pose: 'bras_ouverts' },
  { pattern: /bras?.*(leve|haut|monte|air)/, pose: 'bras_leves' },
  { pattern: /leve?.*(bras|mains|deux)/, pose: 'bras_leves' },
  { pattern: /bras?.*(bas|baisse|descend|sol)/, pose: 'bras_bas' },
  { pattern: /baisse.*(bras)/, pose: 'bras_bas' },
  { pattern: /(leve|monte|hausse|dresse|tends|tends).*(main|bras|mains).*(droit|droite)/, pose: 'main_droite_levee' },
  { pattern: /(main|bras).*(droit|droite).*(leve|haut|monte|air)/, pose: 'main_droite_levee' },
  { pattern: /(leve|monte|hausse|dresse|tends).*(main|bras|mains).*(gauch|left)/, pose: 'main_gauche_levee' },
  { pattern: /(main|bras).*(gauch|left).*(leve|haut|monte|air)/, pose: 'main_gauche_levee' },
  { pattern: /(point|montr|indiq|desig).*(droit|droite)/, pose: 'pointer_droite' },
  { pattern: /(point|montr|indiq|desig).*(gauch)/, pose: 'pointer_gauche' },
  { pattern: /(salue|salut|bonjour|military|garde)/, pose: 'saluer' },
  { pattern: /(coude|elbow).*(haut|leve|monte)/, pose: 'coudes_hauts' },
  { pattern: /(bicep|muscle|force|arm curl)/, pose: 'coudes_hauts' },
  { pattern: /(box|boxe|combat|fighter|poing|frappe)/, pose: 'boxer' },
  { pattern: /(zombie|bras.devant|arms.forward|marche zombie|frankenstein)/, pose: 'bras_devant' },
  { pattern: /(superman|vol|envol|fly|super hero|superhero)/, pose: 'superman' },
  { pattern: /(croix|cross|horizontal|crucifi)/, pose: 'croix' },
  { pattern: /(poing.leve|victoir|triomph|win|success|goal|but)/, pose: 'poing_leve' },
  { pattern: /(applaud|clap|brav)/, pose: 'applaudir' },
  { pattern: /(pri|pray|plead|implor|mains.joint|suppl)/, pose: 'prier' },
  { pattern: /(medite|yoga|zen|calme|buddha|contemple)/, pose: 'mediter' },
  { pattern: /(dance|danse|danser|boogie|groove)/, pose: 'danse' },
  { pattern: /(victoir|winner|champion|yess|hourra|bravo|youpi)/, pose: 'victoire' },
  { pattern: /(garde.a.vous|attention|fixe|rigide|droit)/, pose: 'garde_a_vous' },
  // TÊTE
  { pattern: /(tete|tête|head|regard|regarde|cou).*(droit|droite|right)/, pose: 'tete_droite' },
  { pattern: /(tete|tête|head|regard|regarde|cou).*(gauch|left)/, pose: 'tete_gauche' },
  { pattern: /(tete|tête|head|regard|regarde|cou).*(haut|up|ciel|cieux|plafond)/, pose: 'tete_haut' },
  { pattern: /(tete|tête|head|regard|regarde|cou).*(bas|down|sol|terre|baisse)/, pose: 'tete_bas' },
  { pattern: /(tete|tête|head).*(centre|milieu|normal|droit)/, pose: 'tete_centre' },
  // PROFILS / ROTATIONS
  { pattern: /(profil|profile|cote|côté|lateral|laterale).*(droit|right)/, pose: 'profil_droit' },
  { pattern: /(profil|profile|cote|côté|lateral|laterale).*(gauch|left)/, pose: 'profil_gauche' },
  { pattern: /(tourne.*droit|rotation.*droit|pivote.*droit)/, pose: 'profil_droit' },
  { pattern: /(tourne.*gauch|rotation.*gauch|pivote.*gauch)/, pose: 'profil_gauche' },
  { pattern: /(dos|derriere|arriere|back view|vue arriere)/, pose: 'dos' },
  { pattern: /(face|front|devant|face.*moi|vue.*face|face.*camera)/, pose: 'face' },
  { pattern: /(incliner|penche|bascule|lean).*(gauch)/, pose: 'incliner_gauche' },
  { pattern: /(incliner|penche|bascule|lean).*(droit|droite)/, pose: 'incliner_droite' },
  { pattern: /(penche|incline|courbe|bow|reverenc).*(avant|forward)/, pose: 'penche_avant' },
  { pattern: /(penche|incline).*(arriere|backward|back)/, pose: 'penche_arriere' },
  // DÉPLACEMENTS
  { pattern: /(va|aller|deplace|moves|position).*(gauch|left|ouest)/, pose: 'gauche' },
  { pattern: /(va|aller|deplace|moves|position).*(droit|droite|right|est)/, pose: 'droite' },
  { pattern: /(va|aller|deplace|moves|position|centre|milieu)/, pose: 'centre' },
  { pattern: /(monte|haut|up|leve|eleve|fly|flotte|levitation)/, pose: 'haut' },
  { pattern: /(descend|bas|down|atterri|retombe|sol)/, pose: 'bas' },
  { pattern: /(avance|rapproche|devant|forward)/, pose: 'avancer' },
  { pattern: /(recule|eloigne|arriere|backward|back)/, pose: 'reculer' },
  // NOUVEAUTÉS
  { pattern: /(jambe.*gauch|pied.*gauch|leve.*gauch)/, pose: 'jambe_gauche_levee' },
  { pattern: /(jambe.*droit|pied.*droit|leve.*droit)/, pose: 'jambe_droite_levee' },
  { pattern: /(ecart|split|gym)/, pose: 'grand_ecart' },
  { pattern: /(couch|allong|lit|dodo|sommeil)/, pose: 'se_coucher' },
];

// ── Mots-clés d'animations de base ───────────────────────────────────────
const NLP_ANIM_RULES: Array<{ pattern: RegExp; anim: string; motion?: string; duration?: number; label: string }> = [
  { pattern: /(marche.*arriere|recule|pas.*arriere|moonwalk)/, anim: 'Walk', motion: 'walk_back', label: '🚶 Marche arrière' },
  { pattern: /(^marche|avance|walk|pas|patrouille)/, anim: 'Walk', label: '🚶 Marche' },
  { pattern: /(cours|courir|sprint|run|vite|rapide|dechire|fonc)/, anim: 'Run', label: '🏃 Course' },
  { pattern: /(saute|bond|jump|envole|rebond|saut)/, anim: 'Run', motion: 'jump', duration: 1600, label: '⬆️ Saut' },
  { pattern: /(arrete|stop|pause|halte|immobile|fixe|reste)/, anim: 'Idle', label: '■ Arrêt' },
];

// ── parseCommand v3 : retourne pose, anim ou réinitialise ─────────────────
function parseCommand(raw: string): {
  anim: string | null;
  motion: string | null;
  pose: string | null;
  feedback: string;
  duration?: number;
} {
  const cmd = raw.trim().toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    // Normalisation : enlève la ponctuation, contracte les espaces
    .replace(/[^a-z0-9 ']/g, ' ').replace(/\s+/g, ' ');

  // 1. Réinitialisation universelle
  if (/(^(normal|annuler|fin|reset|libre|reinitialise|defaut|retour|initial)$)/.test(cmd)) {
    return { anim: null, motion: null, pose: null, feedback: 'OK_Normal' };
  }

  // 2. Vérifier les animations de base
  for (const rule of NLP_ANIM_RULES) {
    if (rule.pattern.test(cmd)) {
      return { anim: rule.anim, motion: rule.motion ?? null, pose: null, feedback: `OK_${rule.label}`, duration: rule.duration };
    }
  }

  // 3. Vérifier les poses
  for (const rule of NLP_POSE_RULES) {
    if (rule.pattern.test(cmd)) {
      const poseData = POSE_LIBRARY[rule.pose];
      if (poseData) {
        return { anim: null, motion: null, pose: rule.pose, feedback: `OK_${poseData.emoji} ${poseData.label}` };
      }
    }
  }

  // 4. Recherche floue : cherche un nom de pose direct
  const poseKey = Object.keys(POSE_LIBRARY).find(key =>
    cmd.includes(key.replace(/_/g, ' '))
  );
  if (poseKey) {
    const poseData = POSE_LIBRARY[poseKey];
    return { anim: null, motion: null, pose: poseKey, feedback: `OK_${poseData.emoji} ${poseData.label}` };
  }

  return { anim: null, motion: null, pose: null, feedback: 'UNKNOWN' };
}


function useVoiceCommands() {
  const [voiceAnim, setVoiceAnim] = useState<string | null>(null);
  const [voiceMotion, setVoiceMotion] = useState<string | null>(null);
  const [voicePose, setVoicePose] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [lastTranscript, setLastTranscript] = useState("");
  const [commandFeedback, setCommandFeedback] = useState("");
  
  const recognitionRef = useRef<any>(null);
  const shouldListenRef = useRef(false);
  const feedbackTimeout = useRef<number | null>(null);
  const jumpTimeout = useRef<number | null>(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn("L'API Web Speech n'est pas supportée sur ce navigateur.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'fr-FR'; 
    recognition.continuous = true; 
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
      setCommandFeedback('WAITING');
    };

    recognition.onresult = (event: any) => {
      const lastResult = event.results[event.results.length - 1];
      const raw = lastResult[0].transcript.trim().toLowerCase();
      const { anim, motion, pose, feedback, duration } = parseCommand(raw);

      setLastTranscript(raw);
      setCommandFeedback(feedback);

      if (motion === 'jump') {
        setVoiceAnim('Run');
        setVoiceMotion('jump');
        if (jumpTimeout.current) clearTimeout(jumpTimeout.current);
        jumpTimeout.current = window.setTimeout(() => {
          setVoiceMotion(null);
          setVoiceAnim('Idle');
        }, duration ?? 1600);
      } else {
        setVoiceAnim(anim);
        setVoiceMotion(motion);
        if (pose) setVoicePose(pose);
        else if (anim || feedback === 'OK_Normal') setVoicePose(null);
      }

      if (feedbackTimeout.current) clearTimeout(feedbackTimeout.current);
      feedbackTimeout.current = window.setTimeout(() => {
        setLastTranscript('');
        setCommandFeedback('WAITING');
      }, 4000);
    };

    recognition.onerror = (event: any) => {
      console.warn('Voice error:', event.error);
      if (event.error === 'not-allowed') {
        shouldListenRef.current = false;
        setIsListening(false);
        setCommandFeedback('ERROR_NOTALLOWED');
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      if (shouldListenRef.current) {
        try { recognition.start(); } catch(e) {}
      } else {
        setLastTranscript("");
        setCommandFeedback("");
      }
    };

    recognitionRef.current = recognition;

    return () => {
      shouldListenRef.current = false;
      recognition.stop();
      if (jumpTimeout.current) clearTimeout(jumpTimeout.current);
      if (feedbackTimeout.current) clearTimeout(feedbackTimeout.current);
    };
  }, []);

  const toggleVoice = () => {
    if (isListening) {
      shouldListenRef.current = false;
      recognitionRef.current?.stop();
    } else {
      shouldListenRef.current = true;
      try {
        recognitionRef.current?.start();
      } catch (e) {
        console.error("Erreur start:", e);
      }
    }
  };

  return { voiceAnim, voiceMotion, voicePose, isListening, toggleVoice, lastTranscript, commandFeedback, setVoicePose };
}

// --- Hook pour les commandes texte ---
function useTextCommand() {
  const [textInput, setTextInput] = useState('');
  const [textAnim, setTextAnim] = useState<string | null>(null);
  const [textMotion, setTextMotion] = useState<string | null>(null);
  const [textPose, setTextPose] = useState<string | null>(null);
  const [textFeedback, setTextFeedback] = useState('');
  const jumpTimeout = useRef<number | null>(null);
  const feedbackTimeout = useRef<number | null>(null);
  // Référence vers un setter externe pour vider la pose vocale quand une anim texte est jouée
  const clearVoicePoseRef = useRef<(() => void) | null>(null);

  const submitCommand = (cmd: string) => {
    const { anim, motion, pose, feedback, duration } = parseCommand(cmd);
    setTextFeedback(feedback);

    if (motion === 'jump') {
      // Saut : vider la pose pour que les bras soient libres
      setTextPose(null);
      clearVoicePoseRef.current?.();
      setTextAnim('Run');
      setTextMotion('jump');
      if (jumpTimeout.current) clearTimeout(jumpTimeout.current);
      jumpTimeout.current = window.setTimeout(() => {
        setTextMotion(null);
        setTextAnim('Idle');
      }, duration ?? 1600);
    } else if (anim) {
      // Animation (marche, course, arrêt) : toujours vider la pose
      setTextPose(null);
      clearVoicePoseRef.current?.();
      setTextAnim(anim);
      setTextMotion(motion);
    } else if (pose) {
      // Pose pure : appliquer la pose
      setTextPose(pose);
      setTextAnim(null);
      setTextMotion(null);
    } else if (feedback === 'OK_Normal') {
      // Réinitialisation totale
      setTextPose(null);
      setTextAnim(null);
      setTextMotion(null);
      clearVoicePoseRef.current?.();
    }

    if (feedbackTimeout.current) clearTimeout(feedbackTimeout.current);
    feedbackTimeout.current = window.setTimeout(() => setTextFeedback(''), 3000);
    setTextInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && textInput.trim()) {
      submitCommand(textInput);
    }
  };

  useEffect(() => () => {
    if (jumpTimeout.current) clearTimeout(jumpTimeout.current);
    if (feedbackTimeout.current) clearTimeout(feedbackTimeout.current);
  }, []);

  return { textInput, setTextInput, textAnim, textMotion, textPose, textFeedback, handleKeyDown, submitCommand, clearVoicePoseRef };
}


export function SpatialAnomaly() {
  const section = useActiveSection();
  const { voiceAnim, voiceMotion, voicePose, isListening, toggleVoice, lastTranscript, commandFeedback, setVoicePose } = useVoiceCommands();
  const { textInput, setTextInput, textAnim, textMotion, textPose, textFeedback, handleKeyDown, submitCommand, clearVoicePoseRef } = useTextCommand();
  const audio = useRobotAudio();
  const [isCtrlOpen, setIsCtrlOpen] = useState(false);

  // Brancher clearVoicePoseRef → setVoicePose(null) pour vider la pose vocale via une commande texte
  useEffect(() => {
    clearVoicePoseRef.current = () => setVoicePose(null);
  }, [setVoicePose, clearVoicePoseRef]);
  
  const baseScenario = SCENARIOS[section] ?? SCENARIOS.hero;

  // Pose active : voix > texte
  const activePose = (voicePose ?? textPose) ? POSE_LIBRARY[voicePose ?? textPose!] ?? null : null;

  // Priorité : voix > texte > section du site
  const scenario = useMemo(() => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const isTablet = typeof window !== 'undefined' && window.innerWidth < 1024;
    const updated = { ...baseScenario };

    // Sur mobile : centrage horizontal + descendre le robot
    if (isMobile) {
      updated.x = 0;
      updated.y = -1.5;  // Plus bas pour ne pas cacher le globe
    } else if (isTablet) {
      updated.x = updated.x * 0.6; // Légèrement centré sur tablette
      updated.y = updated.y - 0.2;
    }

    const activeAnim   = voiceAnim  ?? textAnim;
    const activeMotion = voiceMotion ?? textMotion;
    if (activeAnim)   updated.anim   = activeAnim;
    if (activeMotion) updated.motion = activeMotion;
    return updated as Scenario;
  }, [baseScenario, voiceAnim, voiceMotion, textAnim, textMotion]);

  return (
    <div
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 25 }}
    >
      {/* === PANNEAU DE CONTRÔLE HUD / BOUTON STYLISÉ === */}
      {!isCtrlOpen ? (
        /* Bouton compact en haut à droite */
        <button
          onClick={() => setIsCtrlOpen(true)}
          aria-label="Ouvrir le panneau de contrôle du robot"
          className="pointer-events-auto z-50 group"
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            width: '46px',
            height: '46px',
            borderRadius: '14px',
            background: 'linear-gradient(135deg, rgba(5,15,25,0.92) 0%, rgba(0,40,60,0.88) 100%)',
            border: '1px solid rgba(0,240,255,0.45)',
            boxShadow: '0 0 18px rgba(0,240,255,0.2), inset 0 1px 0 rgba(0,240,255,0.18)',
            backdropFilter: 'blur(16px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'rgba(0,240,255,0.9)';
            e.currentTarget.style.boxShadow = '0 0 28px rgba(0,240,255,0.55), inset 0 1px 0 rgba(0,240,255,0.35)';
            e.currentTarget.style.transform = 'scale(1.08)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(0,240,255,0.45)';
            e.currentTarget.style.boxShadow = '0 0 18px rgba(0,240,255,0.2), inset 0 1px 0 rgba(0,240,255,0.18)';
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          <div style={{ position: 'relative', color: '#00f0ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Bot style={{ width: '20px', height: '20px' }} />
            {isListening && (
              <>
                <span style={{ position: 'absolute', top: '-5px', right: '-5px', width: '8px', height: '8px', borderRadius: '50%', background: '#00ff88', animation: 'ping 1s infinite' }} />
                <span style={{ position: 'absolute', top: '-5px', right: '-5px', width: '8px', height: '8px', borderRadius: '50%', background: '#00ff88' }} />
              </>
            )}
          </div>
        </button>
      ) : (
        /* HUD de contrôle robot (V2 - Épuré et futuriste) */
        <div style={{
          position: 'absolute',
          top: '16px',
          right: '16px',
          width: '90%',
          maxWidth: '280px',
          background: 'transparent',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(0, 240, 255, 0.15)',
          borderRadius: '16px',
          boxShadow: '0 10px 40px rgba(0,0,0,0.3), inset 0 1px 1px rgba(255,255,255,0.15)',
          color: 'white',
          zIndex: 100,
          pointerEvents: 'auto',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          transition: 'all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)',
        }}>
            {/* Header du panneau */}
            <div style={{
              padding: '10px 14px 8px',
              borderBottom: '1px solid rgba(0,240,255,0.1)',
              background: 'rgba(0,240,255,0.04)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {/* Icône robot ASCII */}
                <div style={{
                  width: '22px', height: '22px', borderRadius: '5px',
                  background: 'rgba(0,240,255,0.12)',
                  border: '1px solid rgba(0,240,255,0.3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#00f0ff',
                }}>
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <span style={{
                  fontFamily: 'monospace', fontSize: '9px', fontWeight: '700',
                  letterSpacing: '2px', color: '#00f0ff', textTransform: 'uppercase',
                }}>ROBOT CTRL</span>
              </div>
              {/* Indicateur de statut + Bouton Fermer */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <div style={{
                    width: '6px', height: '6px', borderRadius: '50%',
                    background: isListening ? '#00ff88' : '#555',
                    boxShadow: isListening ? '0 0 6px #00ff88' : 'none',
                    animation: isListening ? 'pulse 1.5s infinite' : 'none',
                  }} />
                  <span style={{ fontFamily: 'monospace', fontSize: '8px', color: isListening ? '#00ff88' : '#555', letterSpacing: '1px' }}>
                    {isListening ? 'LIVE' : 'IDLE'}
                  </span>
                </div>

                {/* Bouton Fermer (Réduire) */}
                <button
                  onClick={() => setIsCtrlOpen(false)}
                  aria-label="Réduire le panneau de contrôle du robot"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '4px',
                    width: '20px',
                    height: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'rgba(255,255,255,0.6)',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,50,50,0.2)'; e.currentTarget.style.borderColor = 'rgba(255,50,50,0.5)'; e.currentTarget.style.color = '#fff'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = 'rgba(255,255,255,0.6)'; }}
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>

          <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>

            {/* --- Section Voix --- */}
            <div>
              <div style={{ fontFamily: 'monospace', fontSize: '8px', color: 'rgba(0,240,255,0.5)', letterSpacing: '2px', marginBottom: '7px', textTransform: 'uppercase' }}>
                ▸ Commande Vocale
              </div>
              <button
                onClick={toggleVoice}
                style={{
                  width: '100%',
                  padding: '9px 14px',
                  borderRadius: '8px',
                  border: isListening ? '1px solid rgba(0,240,255,0.6)' : '1px solid rgba(255,255,255,0.08)',
                  background: isListening
                    ? 'linear-gradient(135deg, rgba(0,240,255,0.15) 0%, rgba(0,100,120,0.15) 100%)'
                    : 'rgba(255,255,255,0.03)',
                  color: isListening ? '#00f0ff' : '#666',
                  fontFamily: 'monospace',
                  fontSize: '10px',
                  fontWeight: '700',
                  letterSpacing: '2px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  transition: 'all 0.3s ease',
                  boxShadow: isListening ? '0 0 20px rgba(0,240,255,0.2), inset 0 1px 0 rgba(0,240,255,0.1)' : 'none',
                }}
              >
                {/* Icône micro animée */}
                <div style={{
                  width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0,
                  background: isListening ? 'rgba(0,240,255,0.2)' : 'rgba(255,255,255,0.05)',
                  border: isListening ? '1px solid rgba(0,240,255,0.5)' : '1px solid rgba(255,255,255,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: isListening ? '0 0 10px rgba(0,240,255,0.3)' : 'none',
                }}>
                  {isListening ? <Mic className="w-4 h-4 text-teal-400 animate-pulse" /> : <MicOff className="w-4 h-4 text-gray-400" />}
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1.5px', marginBottom: '1px' }}>
                    {isListening ? 'MICRO ACTIF' : 'ACTIVER MICRO'}
                  </div>
                  <div style={{ fontSize: '8px', color: isListening ? 'rgba(0,240,255,0.6)' : 'rgba(255,255,255,0.2)', letterSpacing: '0.5px', fontWeight: 400 }}>
                    {isListening ? 'Cliquez pour couper' : 'Parlez en français'}
                  </div>
                </div>
              </button>

              {/* Feedback voix (accordéon) */}
              <div style={{
                maxHeight: isListening ? '80px' : '0px',
                opacity: isListening ? 1 : 0,
                overflow: 'hidden',
                transition: 'all 0.4s ease',
                marginTop: isListening ? '8px' : '0',
              }}>
                <div style={{
                  padding: '8px 10px',
                  background: 'rgba(0,240,255,0.04)',
                  border: '1px solid rgba(0,240,255,0.15)',
                  borderRadius: '7px',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '5px' }}>
                    <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#ff0055', animation: 'pulse 1s infinite' }} />
                    <span style={{ fontFamily: 'monospace', fontSize: '8px', color: 'rgba(255,255,255,0.4)', letterSpacing: '1.5px' }}>EN ÉCOUTE</span>
                  </div>
                  <div style={{ fontFamily: 'monospace', fontSize: '10px', color: lastTranscript ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.25)', fontStyle: lastTranscript ? 'italic' : 'normal', marginBottom: '3px', paddingLeft: lastTranscript ? '6px' : '0', borderLeft: lastTranscript ? '2px solid #00f0ff' : 'none' }}>
                    {lastTranscript ? `"${lastTranscript}"` : 'Dites : marche, cours, saute...'}
                  </div>
                  {commandFeedback && commandFeedback !== '' && (
                    <div style={{ fontFamily: 'monospace', fontSize: '9px', fontWeight: 700, color: commandFeedback.startsWith('OK') ? '#00f0ff' : commandFeedback.startsWith('ERROR') ? '#ff4444' : '#ffb703' }}>
                      {commandFeedback === 'WAITING' && '· · · EN ATTENTE'}
                      {commandFeedback.startsWith('OK_') && `✓ ${commandFeedback.substring(3)}`}
                      {commandFeedback === 'UNKNOWN' && '? INCONNU'}
                      {commandFeedback === 'ERROR_NOTALLOWED' && '✗ MICRO REFUSÉ'}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Séparateur */}
            <div style={{ height: '1px', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)' }} />

            {/* --- Section Texte --- */}
            <div>
              <div style={{ fontFamily: 'monospace', fontSize: '8px', color: 'rgba(255,255,255,0.3)', letterSpacing: '2px', marginBottom: '7px', textTransform: 'uppercase' }}>
                ▸ Commande Texte
              </div>
              {/* Input + Bouton */}
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                <input
                  type="text"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="ex: bras croisés, marche..."
                  style={{
                    flex: 1,
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '6px',
                    padding: '7px 10px',
                    fontFamily: 'monospace',
                    fontSize: '10px',
                    color: '#fff',
                    outline: 'none',
                    transition: 'border-color 0.2s',
                  }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = 'rgba(0,240,255,0.5)'; e.currentTarget.style.background = 'rgba(0,240,255,0.04)'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
                />
                <button
                  onClick={() => textInput.trim() && submitCommand(textInput)}
                  style={{
                    width: '30px', height: '30px', borderRadius: '6px', flexShrink: 0,
                    background: 'linear-gradient(135deg, #00f0ff, #0080ff)',
                    border: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#000',
                    boxShadow: '0 2px 10px rgba(0,240,255,0.4)',
                    transition: 'transform 0.15s, box-shadow 0.15s',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.1)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,240,255,0.6)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,240,255,0.4)'; }}
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                </button>
              </div>

                   {/* Raccourcis */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '8px' }}>
                {[
                  { cmd: 'marche', icon: <Footprints className="w-3 h-3 text-teal-400" /> },
                  { cmd: 'marche arrière', icon: <span style={{fontSize:'10px'}}>🔙</span> },
                  { cmd: 'courir', icon: <span style={{fontSize:'10px'}}>🏃</span> },
                  { cmd: 'saute',  icon: <ChevronsUp className="w-3 h-3 text-blue-400" /> },
                  { cmd: 'couche toi', icon: <span style={{fontSize:'10px'}}>🛌</span> },
                  { cmd: 'bras croisés', icon: <span style={{fontSize:'10px'}}>🤞</span> },
                  { cmd: 'stop',   icon: <Hand className="w-3 h-3 text-red-400" /> },
                  { cmd: 'normal', icon: <RotateCcw className="w-3 h-3 text-purple-400" /> },
                ].map(({ cmd, icon }) => (
                  <button
                    key={cmd}
                    onClick={() => submitCommand(cmd)}
                    style={{
                      padding: '3px 9px',
                      borderRadius: '20px',
                      background: 'rgba(0,240,255,0.07)',
                      border: '1px solid rgba(0,240,255,0.2)',
                      color: 'rgba(0,240,255,0.8)',
                      fontFamily: 'monospace',
                      fontSize: '9px',
                      fontWeight: 600,
                      letterSpacing: '0.5px',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      display: 'flex', alignItems: 'center', gap: '4px',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(0,240,255,0.18)'; e.currentTarget.style.borderColor = 'rgba(0,240,255,0.6)'; e.currentTarget.style.color = '#00f0ff'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(0,240,255,0.07)'; e.currentTarget.style.borderColor = 'rgba(0,240,255,0.2)'; e.currentTarget.style.color = 'rgba(0,240,255,0.8)'; }}
                  >
                    {icon}<span>{cmd}</span>
                  </button>
                ))}
              </div>

              {/* Feedback texte */}
              {textFeedback && (
                <div style={{ marginTop: '7px', fontFamily: 'monospace', fontSize: '9px', fontWeight: 700, color: textFeedback.startsWith('OK') ? '#00f0ff' : '#ff4444', letterSpacing: '1px' }}>
                  {textFeedback.startsWith('OK_') && `✓ ${textFeedback.substring(3)}`}
                  {textFeedback === 'UNKNOWN' && '? COMMANDE INCONNUE'}
                </div>
              )}
            </div>

          </div>

          {/* Barre de bas */}
          <div style={{ padding: '6px 14px', borderTop: '1px solid rgba(0,240,255,0.06)', background: 'rgba(0,0,0,0.3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'monospace', fontSize: '7px', color: 'rgba(255,255,255,0.15)', letterSpacing: '1px' }}>ROBOT v2.0</span>
            <button
              onClick={audio.setIsMuted}
              style={{
                background: 'none',
                border: 'none',
                color: audio.isMuted ? 'rgba(255,255,255,0.4)' : '#00f0ff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '0',
                transition: 'color 0.2s',
              }}
              title={audio.isMuted ? "Unmute SFX" : "Mute SFX"}
            >
              {audio.isMuted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
              <span style={{ fontFamily: 'monospace', fontSize: '7px', letterSpacing: '1px' }}>SFX</span>
            </button>
            <span style={{ fontFamily: 'monospace', fontSize: '7px', color: 'rgba(0,240,255,0.3)', letterSpacing: '1px' }}>FR-FR</span>
          </div>
        </div>
      )}

      {/* Analog Joystick */}
      <VirtualJoystick />

      <Canvas
        style={{ pointerEvents: 'none' }}
        camera={{ position: [0, 0, 9], fov: 50 }}
        shadows={{ type: THREE.PCFShadowMap }}
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.5,
        }}
      >
        <MobileCameraSetup />
        <ambientLight intensity={0.8} />
        <Suspense fallback={null}>
          <CinematicRobot scenario={scenario} audio={audio} activePose={activePose} />
        </Suspense>
      </Canvas>
    </div>
  );
}
