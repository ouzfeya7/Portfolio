import { useRef, Suspense, useEffect, useState, useMemo, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, useAnimations, Trail, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { SkeletonUtils } from 'three-stdlib';
import { Volume2, VolumeX, Bot, X, Mic, MicOff, Play, Footprints, Zap, ChevronsUp, Hand, RotateCcw } from 'lucide-react';
import { useRobotAudio } from '../hooks/useRobotAudio';
import { useRobotSpeech } from '../hooks/useRobotSpeech';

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

// Coordonnées Y remontées pour éviter que les pieds ne soient coupés hors-écran
const SCENARIOS: Record<string, Scenario> = {
  hero: { x: 3.5, y: -0.5, rotY: -0.5, anim: 'Idle', motion: 'landing' },
  about: { x: 0, y: -0.5, rotY: 0, anim: 'Walk', motion: 'inspect' },
  skills: { x: 0, y: -0.2, rotY: 0, anim: 'Run', motion: 'combat_dance' }, 
  experience: { x: 4.0, y: -0.5, rotY: -1.5, anim: 'Run', motion: 'dash' },
  projects: { x: 0, y: 1.5, rotY: -Math.PI / 2, anim: 'Run', motion: 'gravity_defy' },
  blogs: { x: -3.5, y: -0.5, rotY: 1.0, anim: 'Walk', motion: 'sit_stealth' },
  contact: { x: 3.5, y: -0.5, rotY: -0.5, anim: 'Idle', motion: 'transmit' },
};

// --- Ajuste la caméra selon la taille de l'écran ---
function MobileCameraSetup() {
  const { camera } = useThree();
  useEffect(() => {
    const update = () => {
      const isMobile = window.innerWidth < 768;
      (camera as THREE.PerspectiveCamera).fov = isMobile ? 70 : 50;
      camera.position.z = isMobile ? 5 : 9;
      (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [camera]);
  return null;
}

function CinematicRobot({ scenario, audio, robotScale }: { scenario: Scenario, audio: ReturnType<typeof useRobotAudio>, robotScale: number }) {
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
  const glitchTime = useRef(0);
  
  // NOUVEAU : Physique et acrobaties
  const lastPos = useRef(new THREE.Vector3(scenario.x, scenario.y, 0));
  const flipAngle = useRef(0);
  const velocity = useRef(new THREE.Vector3());
  const jumpBaseY   = useRef(scenario.y);
  const prevMotion  = useRef('');
  
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 });
  const manualRot = useRef({ x: 0, y: 0 });
  const manualPos = useRef({ x: 0, y: 0 });
  const isDraggingMesh = useRef(false);
  const dragMode = useRef<'translate' | 'rotate' | null>(null);
  const isManuallyPositioned = useRef(false);
  
  // Physique du saut
  const jumpActive  = useRef(false);
  const jumpVelocityY = useRef(0);
  
  const scannerRef = useRef<THREE.SpotLight>(null);
  const scannerTarget = useMemo(() => new THREE.Object3D(), []);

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
    let headBone: THREE.Bone | null = null;
    clone.traverse((object) => {
      if (object instanceof THREE.Bone) {
        if (object.name === 'UpperArm.L') leftUpperArm = object;
        if (object.name === 'UpperArm.R') rightUpperArm = object;
        if (object.name === 'LowerArm.L') leftForeArm = object;
        if (object.name === 'LowerArm.R') rightForeArm = object;
        if (object.name === 'Head') headBone = object;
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
  }, [scenario, actions]);

  // One-shot sounds (dash uniquement — jump/land sont déclenchés dans useFrame physique)
  useEffect(() => {
    if (scenario.motion === 'dash' && !audio.isMuted) {
      audio.playSound('dash');
    }
  }, [scenario.motion, audio]);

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

    // --- POSITIONS (ignorer Y si on est en saut physique) ---
    if (scenario.motion !== 'dash' && scenario.motion !== 'gravity_defy' && !jumpActive.current) {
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
    const shoulderRotation = 1.15; // Bras détendus, légèrement vers le bas

    // Appliquer l'abaissement des bras uniquement en Idle, avec un lerp doux
    // pour éviter le saut visuel lors des transitions depuis Walk/Run
    if (curAnim.current === 'Idle' && scenario.motion !== 'stretch_arms') {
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
      g.rotation.y = lerp(g.rotation.y, finalRotY, 0.1);
      g.rotation.x = lerp(g.rotation.x, finalRotX, 0.1);
      g.rotation.z = lerp(g.rotation.z, 0, 0.1);
      g.position.z = lerp(g.position.z, 0, 0.1);
      
      if (scannerRef.current) {
         scannerRef.current.intensity = scenario.motion === 'inspect' ? 15 : 0;
      }
    } else {
      // --- PHYSIQUE ET TRANSITIONS (ACROBATIES) ---
      // Calcul de la vélocité actuelle (dx, dy)
      const dx = g.position.x - lastPos.current.x;
      const dy = g.position.y - lastPos.current.y;
      velocity.current.set(dx, dy, 0);
      lastPos.current.copy(g.position);
      
      // Si la vélocité horizontale est très forte (changement de section), déclencher un salto/tonneau (barrel roll)
      if (Math.abs(dx) > 0.05 && scenario.motion !== 'gravity_defy') {
         flipAngle.current += dx * 2.0; // Tourne proportionnellement à la vitesse
      } else {
         // Revenir doucement à l'endroit
         flipAngle.current = lerp(flipAngle.current, 0, 0.1);
      }
      
      // Banking dynamique : le robot se penche dans les virages
      const bankAngle = dx * 1.5;
      const diveAngle = -dy * 1.5;

      if (scenario.motion !== 'gravity_defy' && scenario.motion !== 'combat_dance' && scenario.motion !== 'landing') {
        g.rotation.z = lerp(g.rotation.z, bankAngle + flipAngle.current, 0.1);
        g.rotation.y = lerp(g.rotation.y, finalRotY + bankAngle * 0.5, 0.1);
        g.rotation.x = lerp(g.rotation.x, finalRotX + diveAngle, 0.1);
      }

      // --- ACCESSOIRES CINÉMATIQUES ---
      if (scannerRef.current) {
         scannerRef.current.intensity = scenario.motion === 'inspect' ? 15 : 0;
      }

      // --- CHORÉGRAPHIES PROCÉDURALES (Actions détaillées) ---
      switch (scenario.motion) {
        case 'landing': {
          // Hero : Lévitation majestueuse de super-héros avec suivi de la souris (parallax)
          g.position.y = lerp(g.position.y, tgtY.current + Math.sin(t * 1.5) * 0.2, 0.05);
          
          const targetRotY = finalRotY + mouseX * 0.6;
          const targetRotX = finalRotX - mouseY * 0.4;
          
          g.rotation.y = lerp(g.rotation.y, targetRotY, 0.08);
          g.rotation.x = lerp(g.rotation.x, targetRotX, 0.08);
          g.rotation.z = lerp(g.rotation.z, Math.sin(t * 0.5) * 0.08 - mouseX * 0.15 + flipAngle.current, 0.05);
          break;
        }
        case 'inspect': {
          // About : Rapprochement spectaculaire et freinage sec
          g.position.z = lerp(g.position.z, 2.5, 0.04); 
          if (scannerRef.current) {
             scannerTarget.position.set(mouseX * 2, mouseY * 2 - 2, 4);
          }
          break;
        }
        case 'combat_dance': {
          // Skills : Arts martiaux rapides, pirouettes 360
          g.position.z = lerp(g.position.z, 0, 0.05);
          g.position.x = lerp(g.position.x, tgtX.current + Math.sin(t * 2.5) * 1.5, 0.1);
          g.rotation.z = lerp(g.rotation.z, t * 1.5, 0.08); // Pirouette continue !
          g.rotation.y = lerp(g.rotation.y, manualRot.current.y, 0.1);
          g.rotation.x = lerp(g.rotation.x, Math.sin(t * 3) * 0.4, 0.1); 
          break;
        }
        case 'dash': {
          // Experience : Course ninja (penché en avant, vitesse extrême)
          g.position.z = lerp(g.position.z, 0, 0.05);
          g.position.y = lerp(g.position.y, tgtY.current, 0.1);
          
          // Penché ninja très agressif via traversal direct
          clone.traverse((obj) => {
            if (obj.name === 'Spine' || obj.name === 'Hips') {
              (obj as THREE.Bone).rotation.x = lerp((obj as THREE.Bone).rotation.x, 0.5, 0.08);
            }
          });
          
          const dashCycle = t % 2.5;
          if (dashCycle < 0.1 && glitchTime.current <= 0) {
             glitchTime.current = 0.5;
             g.position.x = -6; // Téléportation (Dash)
          } else {
             g.position.x = lerp(g.position.x, tgtX.current + 1, 0.04); 
          }
          break;
        }
        case 'gravity_defy': {
          // Projects : Zéro-Gravité (Astronaute flottant). 
          // CORRECTION DU BUG : On ne force plus Math.PI brutalement, on fait une rotation 3D douce.
          g.position.x = lerp(g.position.x, tgtX.current + Math.sin(t * 0.8) * 1.5, 0.05);
          g.position.y = lerp(g.position.y, tgtY.current + Math.cos(t * 0.7) * 1.0, 0.05);
          g.position.z = lerp(g.position.z, 1.5, 0.05);
          
          // Rotation fluide sur tous les axes comme dans l'espace
          g.rotation.x = lerp(g.rotation.x, Math.sin(t * 0.4) * 0.5, 0.05);
          g.rotation.y = lerp(g.rotation.y, t * 0.3, 0.02); // Tourne lentement sur lui-même
          g.rotation.z = lerp(g.rotation.z, Math.sin(t * 0.3) * 0.4, 0.05);
          
          // Étirement des bras style "chute libre"
          if (armBones.leftUpperArm) (armBones.leftUpperArm as THREE.Bone).rotation.z = lerp((armBones.leftUpperArm as THREE.Bone).rotation.z, 1.2, 0.1);
          if (armBones.rightUpperArm) (armBones.rightUpperArm as THREE.Bone).rotation.z = lerp((armBones.rightUpperArm as THREE.Bone).rotation.z, -1.2, 0.1);
          break;
        }
        case 'sit_stealth': {
          // Blogs : Descente furtive style Spiderman, le robot s'abaisse lentement
          g.position.z = lerp(g.position.z, -1, 0.03); 
          g.position.y = lerp(g.position.y, tgtY.current - 1.2 + Math.sin(t) * 0.1, 0.05); 
          g.rotation.x = lerp(g.rotation.x, 0.4, 0.05); // Penche le regard vers le bas
          g.rotation.z = lerp(g.rotation.z, flipAngle.current, 0.1);
          
          materials.forEach(mat => {
             mat.wireframe = true;
             mat.opacity = lerp(mat.opacity, 0.15, 0.05);
             mat.emissiveIntensity = lerp(mat.emissiveIntensity, 0.0, 0.05);
          });
          break;
        }
        case 'stretch_arms': {
          g.position.z = lerp(g.position.z, 0, 0.05);
          g.rotation.x = lerp(g.rotation.x, -0.1, 0.05);
          // Bras tendus en avant façon zombie / t-pose avant
          if (armBones.leftUpperArm) {
             (armBones.leftUpperArm as THREE.Bone).rotation.z = lerp((armBones.leftUpperArm as THREE.Bone).rotation.z, 1.5, 0.1);
             (armBones.leftUpperArm as THREE.Bone).rotation.x = lerp((armBones.leftUpperArm as THREE.Bone).rotation.x, -1.0, 0.1);
          }
          if (armBones.rightUpperArm) {
             (armBones.rightUpperArm as THREE.Bone).rotation.z = lerp((armBones.rightUpperArm as THREE.Bone).rotation.z, -1.5, 0.1);
             (armBones.rightUpperArm as THREE.Bone).rotation.x = lerp((armBones.rightUpperArm as THREE.Bone).rotation.x, -1.0, 0.1);
          }
          break;
        }
        case 'lift_leg': {
          g.position.y = lerp(g.position.y, tgtY.current + 0.3, 0.1);
          g.rotation.x = lerp(g.rotation.x, -0.2, 0.05);
          // Rotation du robot complet pour faire levier
          g.rotation.z = lerp(g.rotation.z, -0.2, 0.05);
          
          // Lever une jambe (on cible l'os de la jambe gauche s'il existe)
          let leftLeg: any = null;
          let leftKnee: any = null;
          clone.traverse((obj) => {
             if (obj.name === 'UpperLeg.L') leftLeg = obj;
             if (obj.name === 'LowerLeg.L') leftKnee = obj;
          });
          
          if (leftLeg) {
             leftLeg.rotation.x = lerp(leftLeg.rotation.x, -1.5, 0.1);
             leftLeg.rotation.z = lerp(leftLeg.rotation.z, 0.2, 0.1);
          }
          if (leftKnee) {
             leftKnee.rotation.x = lerp(leftKnee.rotation.x, 1.5, 0.1);
          }
          break;
        }
        case 'transmit': {
          g.position.z = lerp(g.position.z, 1, 0.05);
          g.position.y = lerp(g.position.y, tgtY.current + 0.5 + Math.sin(t * 2) * 0.1, 0.05);
          g.rotation.x = lerp(g.rotation.x, -0.1, 0.05); 
          break;
        }
        case 'walk_back': {
          // Le robot recule : rotation de 180° et z négatif
          g.rotation.y = lerp(g.rotation.y, Math.PI, 0.05);
          g.position.z = lerp(g.position.z, -1.5, 0.03);
          break;
        }
        case 'jump': {
          // Géré par la physique au-dessus - rien à faire ici
          break;
        }
      }
      
      if (!['inspect', 'sit_stealth', 'combat_dance', 'transmit', 'jump', 'stretch_arms', 'lift_leg', 'walk_back'].includes(scenario.motion ?? '')) {
         g.position.z = lerp(g.position.z, 0, 0.05);
      }
    }
  });

  return (
    <group ref={grp}>
      <group ref={meshGroup}>
        {/* Le modèle "Soldier" utilisé comme un Robot */}
        <primitive object={clone} scale={robotScale} />
        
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
        
        {/* Effet visuel "Aura de puissance" selon le scénario */}
        {['combat_dance', 'jump', 'dash'].includes(scenario.motion || '') && (
          <Sparkles count={150} scale={2} size={4} speed={2} opacity={0.6} color="#ff7b00" position={[0, 1, 0]} />
        )}
        {['stretch_arms', 'lift_leg', 'transmit'].includes(scenario.motion || '') && (
          <Sparkles count={50} scale={1.5} size={2} speed={0.5} opacity={0.8} color="#00f0ff" position={[0, 1.5, 0]} />
        )}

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

// --- Logique de traitement des commandes (partagée voix + texte) ---
export type ChatMessage = { sender: 'USER' | 'ROBOT'; text: string; id: number };

function parseCommand(raw: string): { anim: string | null; motion: string | null; feedback: string; intent: string } {
  const command = raw.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  
  if (command.match(/(arriere|recule|en arriere|marche arriere|retourne|reviens)/)) {
    return { anim: 'Walk', motion: 'walk_back', feedback: 'OK_Arriere', intent: 'WALK_BACK' };
  } else if (command.match(/(marche|marcher|avance|avancer|viens|approche)/)) {
    return { anim: 'Walk', motion: null, feedback: 'OK_Marche', intent: 'MOVE' };
  } else if (command.match(/(cours|courir|vite|sprint|dash|rapide)/)) {
    return { anim: 'Run', motion: 'dash', feedback: 'OK_Course', intent: 'MOVE' };
  } else if (command.match(/(saute|sauter|bond|bondir|vol|envole|saut)/)) {
    return { anim: 'Run', motion: 'jump', feedback: 'OK_Saut', intent: 'JUMP' };
  } else if (command.match(/(arrete|stop|pause|immobile|halte|reste la|reste ici)/)) {
    return { anim: 'Idle', motion: null, feedback: 'OK_Arret', intent: 'STOP' };
  } else if (command.match(/(danse|fete|celebre|tourne|pirouette|dance)/)) {
    return { anim: 'Run', motion: 'combat_dance', feedback: 'OK_Danse', intent: 'DANCE' };
  } else if (command.match(/(combat|demo|demonstration|montre|style|kung|karate|boxe)/)) {
    return { anim: 'Run', motion: 'combat_dance', feedback: 'OK_Danse', intent: 'DANCE' };
  } else if (command.match(/(inspecte|cherche|regarde|scan|analyse|observe)/)) {
    return { anim: 'Walk', motion: 'inspect', feedback: 'OK_Inspect', intent: 'INSPECT' };
  } else if (command.match(/(bonjour|salut|coucou|yo|hello|hi)/)) {
    return { anim: 'Idle', motion: 'transmit', feedback: 'OK_Bonjour', intent: 'GREETING' };
  } else if (command.match(/(cache|assis|discretion|furtif|planque)/)) {
    return { anim: 'Walk', motion: 'sit_stealth', feedback: 'OK_Cache', intent: 'MOVE' };
  } else if (command.match(/(deux bras|les deux|les bras|tendre|etire|allonge|bras)/)) {
    return { anim: 'Idle', motion: 'stretch_arms', feedback: 'OK_Bras', intent: 'STRETCH_ARMS' };
  } else if (command.match(/(jambe gauche|gauche|leve la jambe|leve jambe|jambe|pied|flamingo)/)) {
    return { anim: 'Idle', motion: 'lift_leg', feedback: 'OK_Jambe', intent: 'LIFT_LEG' };
  } else if (command.match(/(normal|annuler|fin|reinitialise|reset|libre|relache|repose)/)) {
    return { anim: null, motion: null, feedback: 'OK_Normal', intent: 'STOP' };
  }
  return { anim: null, motion: null, feedback: 'UNKNOWN', intent: 'UNKNOWN' };
}

function parseMultipleCommands(raw: string) {
  // Normaliser d'abord la phrase complète
  const normalized = raw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  // Découper la phrase sur les mots de liaison (puis, ensuite, et, apres)
  const parts = normalized.split(/\b(?:puis|ensuite|et|apres|apres)\b/i);
  const cmds = [];
  for (const part of parts) {
    if (!part.trim()) continue;
    // parseCommand re-normalise mais c'est ok car déjà normalisé
    const parsed = parseCommand(part);
    if (parsed.intent !== 'UNKNOWN') {
      cmds.push(parsed);
    }
  }
  // Si aucune commande valide n'est trouvée, on retourne la phrase entière au parseur
  if (cmds.length === 0) return [parseCommand(raw)];
  return cmds;
}

function useVoiceCommands(onCommand: (cmd: string) => void) {
  const [isListening, setIsListening] = useState(false);
  const [commandFeedback, setCommandFeedback] = useState("");
  
  const recognitionRef = useRef<any>(null);
  const shouldListenRef = useRef(false);
  const feedbackTimeout = useRef<number | null>(null);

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
      
      setCommandFeedback('OK_Marche'); // Feedback temporaire visuel
      onCommand(raw);

      if (feedbackTimeout.current) clearTimeout(feedbackTimeout.current);
      feedbackTimeout.current = window.setTimeout(() => {
        setCommandFeedback('WAITING');
      }, 4000);
    };

    recognition.onerror = (event: any) => {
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
        setCommandFeedback("");
      }
    };

    recognitionRef.current = recognition;

    return () => {
      shouldListenRef.current = false;
      recognition.stop();
      if (feedbackTimeout.current) clearTimeout(feedbackTimeout.current);
    };
  }, [onCommand]);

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

  return { isListening, toggleVoice, commandFeedback };
}

// --- Hook pour les commandes texte ---
function useTextCommand(onCommand: (cmd: string) => void) {
  const [textInput, setTextInput] = useState('');

  const submitCommand = (cmd: string) => {
    onCommand(cmd);
    setTextInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && textInput.trim()) {
      submitCommand(textInput);
    }
  };

  return { textInput, setTextInput, handleKeyDown, submitCommand };
}


export function SpatialAnomaly() {
  const section = useActiveSection();
  const { speak } = useRobotSpeech();
  
  const [chatLog, setChatLog] = useState<ChatMessage[]>([]);
  
  const addLog = useCallback((sender: 'USER' | 'ROBOT', text: string) => {
    setChatLog(prev => [...prev, { sender, text, id: Date.now() + Math.random() }]);
  }, []);

  // -- Queue des commandes
  const [commandQueue, setCommandQueue] = useState<any[]>([]);
  const [activeAnim, setActiveAnim] = useState<string | null>(null);
  const [activeMotion, setActiveMotion] = useState<string | null>(null);

  const handleCommand = useCallback((raw: string) => {
    addLog('USER', raw);
    const cmds = parseMultipleCommands(raw);
    
    // Si la file était vide, on déclenche de suite, sinon on ajoute à la suite
    setCommandQueue(prev => [...prev, ...cmds]);
  }, [addLog]);

  useEffect(() => {
    if (commandQueue.length > 0) {
      const currentCmd = commandQueue[0];
      
      setActiveAnim(currentCmd.anim);
      setActiveMotion(currentCmd.motion);
      
      const spokenResponse = speak(currentCmd.intent);
      if (spokenResponse) {
        addLog('ROBOT', spokenResponse);
      } else {
        addLog('ROBOT', currentCmd.intent === 'UNKNOWN' ? "Je ne comprends pas cette requête." : "Action confirmée.");
      }

      // Durée dynamique en fonction de l'action
      let duration = 3000;
      if (currentCmd.feedback === 'OK_Saut') duration = 1500;
      else if (currentCmd.feedback === 'OK_Danse') duration = 4000;
      else if (currentCmd.feedback === 'OK_Bras' || currentCmd.feedback === 'OK_Jambe') duration = 3000;
      else if (currentCmd.feedback === 'OK_Marche' || currentCmd.feedback === 'OK_Course') duration = 2500;

      const timer = window.setTimeout(() => {
        setCommandQueue(prev => prev.slice(1));
      }, duration);

      return () => clearTimeout(timer);
    } else {
      setActiveAnim(null);
      setActiveMotion(null);
    }
  }, [commandQueue, speak, addLog]);

  const { isListening, toggleVoice } = useVoiceCommands(handleCommand);
  const { textInput, setTextInput, handleKeyDown, submitCommand } = useTextCommand(handleCommand);
  const audio = useRobotAudio();
  const [isCtrlOpen, setIsCtrlOpen] = useState(false);
  
  // Echelle recalculée : la taille précédente était tellement grande que le robot 
  // était littéralement PLUS GRAND que la hauteur de l'écran, ce qui coupait ses jambes.
  // Voici les tailles MAXIMALES absolues pour qu'il tienne entièrement dans l'écran.
  const [robotScale, setRobotScale] = useState(() => {
    if (typeof window === 'undefined') return 4.5;
    const w = window.innerWidth;
    if (w < 768) return 6.5;  // Max possible sur mobile vertical
    if (w < 1024) return 3.5; // Tablette
    if (w < 1440) return 4.0; // Laptop
    return 4.5;               // Max possible sur bureau horizontal
  });

  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      if (w < 768) setRobotScale(6.5);
      else if (w < 1024) setRobotScale(3.5);
      else if (w < 1440) setRobotScale(4.0);
      else setRobotScale(4.5);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  const baseScenario = SCENARIOS[section] ?? SCENARIOS.hero;

  // Priorité : activeAnim (queue) > section du site
  const scenario = useMemo(() => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 1024;
    const updated = { ...baseScenario };
    
    // On mobile, center the robot and bring it closer
    if (isMobile) {
      updated.x = 0;
      updated.y = -1.5; 
    }

    if (activeAnim) updated.anim = activeAnim;
    if (activeMotion) updated.motion = activeMotion;
    return updated as Scenario;
  }, [baseScenario, activeAnim, activeMotion]);

  return (
    <>
      {/* === PANNEAU DE CONTRÔLE HUD / BOUTON STYLISÉ === */}
      {!isCtrlOpen ? (
        <button
          onClick={() => setIsCtrlOpen(true)}
          aria-label="Ouvrir le panneau de contrôle du robot"
          className="fixed md:bottom-6 bottom-24 md:left-6 left-4 pointer-events-auto z-50 group flex items-center gap-2 md:gap-3 px-3 md:px-4 py-1.5 md:py-2.5 rounded-full transition-all duration-300 transform hover:scale-105 active:scale-95 cursor-pointer"
          style={{
            background: 'linear-gradient(135deg, rgba(5,15,25,0.9) 0%, rgba(0,40,60,0.85) 100%)',
            border: '1px solid rgba(0,240,255,0.4)',
            boxShadow: '0 0 20px rgba(0,240,255,0.25), inset 0 1px 0 rgba(0,240,255,0.2)',
            backdropFilter: 'blur(16px)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'rgba(0,240,255,0.9)';
            e.currentTarget.style.boxShadow = '0 0 30px rgba(0,240,255,0.6), inset 0 1px 0 rgba(0,240,255,0.4)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(0,240,255,0.4)';
            e.currentTarget.style.boxShadow = '0 0 20px rgba(0,240,255,0.25), inset 0 1px 0 rgba(0,240,255,0.2)';
          }}
        >
          {/* Icône Robot avec halo animé */}
          <div className="relative flex items-center justify-center w-8 h-8 md:w-8 md:h-8 rounded-full bg-teal/10 border border-teal/40 group-hover:bg-teal/25 transition-colors text-teal group-hover:text-white">
            <Bot className="w-4 h-4" />
            {isListening && (
              <>
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#00ff88] animate-ping" />
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#00ff88]" />
              </>
            )}
          </div>

          <div className="hidden sm:flex flex-col text-left font-mono">
            <span className="text-[11px] font-bold tracking-widest text-teal uppercase group-hover:text-white transition-colors">
              CTRL OUSMANE
            </span>
            <span className="text-[8px] text-gray-400 tracking-wider">
              {isListening ? 'MICRO ACTIF · EN ÉCOUTE' : 'CLIQUEZ POUR CONTRÔLER'}
            </span>
          </div>

          {/* Indicateur de statut en ligne */}
          <div className="flex items-center gap-1.5 ml-0.5 md:ml-1 pl-1.5 md:pl-2 border-l border-white/10">
            <div
              className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full"
              style={{
                background: isListening ? '#00ff88' : '#00f0ff',
                boxShadow: isListening ? '0 0 8px #00ff88' : '0 0 6px #00f0ff',
                animation: isListening ? 'pulse 1.5s infinite' : 'none',
              }}
            />
          </div>
        </button>
      ) : (
        <div
          className="fixed md:bottom-6 bottom-24 md:left-4 left-2 pointer-events-auto z-50 animate-in fade-in zoom-in-95 duration-300 transition-all w-[92vw] sm:w-auto sm:min-w-65 max-w-70 md:max-w-75"
        >
          {/* Carte principale */}
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(0,0,0,0.85) 0%, rgba(5,15,25,0.92) 100%)',
              border: '1px solid rgba(0,240,255,0.2)',
              borderRadius: '12px',
              boxShadow: '0 8px 32px rgba(0,0,0,0.6), inset 0 1px 0 rgba(0,240,255,0.08)',
              backdropFilter: 'blur(20px)',
              overflow: 'hidden',
            }}
          >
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
                }}>OUSMANE CTRL</span>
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

              {/* Terminal / Chat Log */}
              <div 
                ref={(el) => { if (el) el.scrollTop = el.scrollHeight; }}
                style={{
                height: '100px',
                background: 'rgba(0,0,0,0.5)',
                border: '1px solid rgba(0,240,255,0.15)',
                borderRadius: '7px',
                marginTop: '8px',
                padding: '8px',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                boxShadow: 'inset 0 0 10px rgba(0,0,0,0.8)',
              }}>
                {chatLog.length === 0 ? (
                  <div style={{ fontFamily: 'monospace', fontSize: '9px', color: 'rgba(255,255,255,0.3)', textAlign: 'center', marginTop: '30px' }}>
                    Aucune communication.
                  </div>
                ) : (
                  chatLog.map((log) => (
                    <div key={log.id} style={{
                      fontFamily: 'monospace',
                      fontSize: '9px',
                      color: log.sender === 'USER' ? '#fff' : '#00f0ff',
                      paddingLeft: log.sender === 'ROBOT' ? '8px' : '0',
                      borderLeft: log.sender === 'ROBOT' ? '2px solid rgba(0,240,255,0.5)' : 'none',
                      opacity: 0.9,
                    }}>
                      <span style={{ opacity: 0.5 }}>[{log.sender === 'ROBOT' ? 'OUSMANE' : log.sender}]</span> {log.text}
                    </div>
                  ))
                )}
                
                {/* Indicateur de saisie/voix en cours */}
                {isListening && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px', paddingLeft: '8px', borderLeft: '2px solid #ff0055' }}>
                    <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#ff0055', animation: 'pulse 1s infinite' }} />
                    <span style={{ fontFamily: 'monospace', fontSize: '8px', color: 'rgba(255,255,255,0.4)' }}>EN ÉCOUTE...</span>
                  </div>
                )}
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
                  placeholder="ex: marche..."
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
                  { cmd: 'cours',  icon: <Zap className="w-3 h-3 text-yellow-400" /> },
                  { cmd: 'saute',  icon: <ChevronsUp className="w-3 h-3 text-blue-400" /> },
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

              {/* Le feedback texte a été remplacé par le terminal commun au-dessus */}
            </div>

          </div>

          {/* Barre de bas */}
          <div style={{ padding: '6px 14px', borderTop: '1px solid rgba(0,240,255,0.06)', background: 'rgba(0,0,0,0.3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'monospace', fontSize: '7px', color: 'rgba(255,255,255,0.15)', letterSpacing: '1px' }}>OUSMANE v2.0</span>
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
      </div>
      )}



      <Canvas
        className="fixed inset-0 pointer-events-none"
        style={{ zIndex: 25, pointerEvents: 'none' }}
        camera={{ position: [0, 0, 9], fov: 50 }}
        shadows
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
          <CinematicRobot scenario={scenario} audio={audio} robotScale={robotScale} />
        </Suspense>
      </Canvas>
    </>
  );
}
