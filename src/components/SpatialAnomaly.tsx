import { useRef, Suspense, useEffect, useState, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, useAnimations, Trail } from '@react-three/drei';
import * as THREE from 'three';
import { SkeletonUtils } from 'three-stdlib';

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
  
  // Physique du saut
  const jumpActive  = useRef(false);
  const jumpVelocityY = useRef(0);
  const jumpBaseY   = useRef(scenario.y);
  const prevMotion  = useRef('');
  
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
    if (curAnim.current === 'Idle') {
      const boneSpeed = 0.06; // Vitesse de transition douce (évite le T-pose soudain)
      if (armBones.leftUpperArm) {
          armBones.leftUpperArm.rotation.z = lerp(armBones.leftUpperArm.rotation.z, shoulderRotation + breathing, boneSpeed);
          armBones.leftUpperArm.rotation.x = lerp(armBones.leftUpperArm.rotation.x, 0.15, boneSpeed);
      }
      if (armBones.rightUpperArm) {
          armBones.rightUpperArm.rotation.z = lerp(armBones.rightUpperArm.rotation.z, -shoulderRotation - breathing, boneSpeed);
          armBones.rightUpperArm.rotation.x = lerp(armBones.rightUpperArm.rotation.x, 0.15, boneSpeed);
      }
      if (armBones.leftForeArm) {
          armBones.leftForeArm.rotation.z = lerp(armBones.leftForeArm.rotation.z, 0.1, boneSpeed);
          armBones.leftForeArm.rotation.x = lerp(armBones.leftForeArm.rotation.x, 0.1, boneSpeed);
      }
      if (armBones.rightForeArm) {
          armBones.rightForeArm.rotation.z = lerp(armBones.rightForeArm.rotation.z, -0.1, boneSpeed);
          armBones.rightForeArm.rotation.x = lerp(armBones.rightForeArm.rotation.x, 0.1, boneSpeed);
      }
      if (armBones.headBone && !dragRef.current.active) {
        armBones.headBone.rotation.y = lerp(armBones.headBone.rotation.y, Math.sin(t * 0.8) * 0.15, 0.05);
        armBones.headBone.rotation.x = lerp(armBones.headBone.rotation.x, Math.cos(t * 1.2) * 0.08, 0.05);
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
        case 'jump': {
          // Géré par la physique au-dessus - rien à faire ici
          break;
        }
      }
      
      if (!['inspect', 'sit_stealth', 'combat_dance', 'transmit', 'jump'].includes(scenario.motion)) {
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

// --- Logique de traitement des commandes (partagée voix + texte) ---
function parseCommand(raw: string): { anim: string | null; motion: string | null; feedback: string } {
  const command = raw.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (command.match(/(marche|marcher|avance|avancer)/)) {
    return { anim: 'Walk', motion: null, feedback: 'OK_Marche' };
  } else if (command.match(/(cours|courir|vite|sprint)/)) {
    return { anim: 'Run', motion: null, feedback: 'OK_Course' };
  } else if (command.match(/(saute|sauter|bond|bondir|vol|envole)/)) {
    return { anim: 'Run', motion: 'jump', feedback: 'OK_Saut' };
  } else if (command.match(/(arrete|stop|pause|immobile|halte)/)) {
    return { anim: 'Idle', motion: null, feedback: 'OK_Arret' };
  } else if (command.match(/(normal|annuler|fin|reinitialise|reset|libre)/)) {
    return { anim: null, motion: null, feedback: 'OK_Normal' };
  }
  return { anim: null, motion: null, feedback: 'UNKNOWN' };
}


function useVoiceCommands() {
  const [voiceAnim, setVoiceAnim] = useState<string | null>(null);
  const [voiceMotion, setVoiceMotion] = useState<string | null>(null);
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
      const { anim, motion, feedback } = parseCommand(raw);

      setLastTranscript(raw);
      setCommandFeedback(feedback);

      if (feedback === 'OK_Saut') {
        setVoiceAnim('Run');
        setVoiceMotion('jump');
        if (jumpTimeout.current) clearTimeout(jumpTimeout.current);
        jumpTimeout.current = window.setTimeout(() => {
          setVoiceMotion(null);
          setVoiceAnim('Idle');
        }, 1500);
      } else {
        setVoiceAnim(anim);
        setVoiceMotion(motion);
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
      // 'no-speech' est normal, on laisse onend relancer
    };

    recognition.onend = () => {
      setIsListening(false);
      // Relance automatiquement si c'était censé écouter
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

  return { voiceAnim, voiceMotion, isListening, toggleVoice, lastTranscript, commandFeedback };
}

// --- Hook pour les commandes texte ---
function useTextCommand() {
  const [textInput, setTextInput] = useState('');
  const [textAnim, setTextAnim] = useState<string | null>(null);
  const [textMotion, setTextMotion] = useState<string | null>(null);
  const [textFeedback, setTextFeedback] = useState('');
  const jumpTimeout = useRef<number | null>(null);
  const feedbackTimeout = useRef<number | null>(null);

  const submitCommand = (cmd: string) => {
    const { anim, motion, feedback } = parseCommand(cmd);
    setTextFeedback(feedback);

    if (feedback === 'OK_Saut') {
      setTextAnim('Run');
      setTextMotion('jump');
      if (jumpTimeout.current) clearTimeout(jumpTimeout.current);
      jumpTimeout.current = window.setTimeout(() => {
        setTextMotion(null);
        setTextAnim('Idle');
      }, 1500);
    } else {
      setTextAnim(anim);
      setTextMotion(motion);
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

  return { textInput, setTextInput, textAnim, textMotion, textFeedback, handleKeyDown, submitCommand };
}


export function SpatialAnomaly() {
  const section = useActiveSection();
  const { voiceAnim, voiceMotion, isListening, toggleVoice, lastTranscript, commandFeedback } = useVoiceCommands();
  const { textInput, setTextInput, textAnim, textMotion, textFeedback, handleKeyDown, submitCommand } = useTextCommand();
  
  const baseScenario = SCENARIOS[section] ?? SCENARIOS.hero;

  // Priorité : voix > texte > section du site
  const scenario = useMemo(() => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 1024;
    const updated = { ...baseScenario };
    
    // On mobile, center the robot
    if (isMobile) {
      updated.x = 0;
      updated.y = -1.2; // Move up a bit on mobile to be more visible
    }

    const activeAnim = voiceAnim ?? textAnim;
    const activeMotion = voiceMotion ?? textMotion;
    if (activeAnim) updated.anim = activeAnim;
    if (activeMotion) updated.motion = activeMotion;
    return updated as Scenario;
  }, [baseScenario, voiceAnim, voiceMotion, textAnim, textMotion]);

  return (
    <div
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 25 }}
    >
      {/* === PANNEAU DE CONTRÔLE HUD === */}
      <div
        className="absolute bottom-6 left-4 pointer-events-auto z-50"
        style={{ width: '230px' }}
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
                fontSize: '11px',
              }}>🤖</div>
              <span style={{
                fontFamily: 'monospace', fontSize: '9px', fontWeight: '700',
                letterSpacing: '2px', color: '#00f0ff', textTransform: 'uppercase',
              }}>ROBOT CTRL</span>
            </div>
            {/* Indicateur de statut */}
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
                  fontSize: '13px',
                  boxShadow: isListening ? '0 0 10px rgba(0,240,255,0.3)' : 'none',
                }}>
                  {isListening ? '🎙️' : '🔇'}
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
                      {commandFeedback === 'OK_Marche' && '✓ MARCHE'}
                      {commandFeedback === 'OK_Course' && '✓ COURSE'}
                      {commandFeedback === 'OK_Saut' && '↑ SAUT !'}
                      {commandFeedback === 'OK_Arret' && '■ ARRÊT'}
                      {commandFeedback === 'OK_Normal' && '◈ MODE NORMAL'}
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
                    fontSize: '11px', fontWeight: 700, color: '#000',
                    boxShadow: '0 2px 10px rgba(0,240,255,0.4)',
                    transition: 'transform 0.15s, box-shadow 0.15s',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.1)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,240,255,0.6)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,240,255,0.4)'; }}
                >
                  ▶
                </button>
              </div>

              {/* Raccourcis */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '8px' }}>
                {[
                  { cmd: 'marche', icon: '🚶' },
                  { cmd: 'cours',  icon: '🏃' },
                  { cmd: 'saute',  icon: '🦘' },
                  { cmd: 'stop',   icon: '✋' },
                  { cmd: 'normal', icon: '◈'  },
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
                      display: 'flex', alignItems: 'center', gap: '3px',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(0,240,255,0.18)'; e.currentTarget.style.borderColor = 'rgba(0,240,255,0.6)'; e.currentTarget.style.color = '#00f0ff'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(0,240,255,0.07)'; e.currentTarget.style.borderColor = 'rgba(0,240,255,0.2)'; e.currentTarget.style.color = 'rgba(0,240,255,0.8)'; }}
                  >
                    <span>{icon}</span>{cmd}
                  </button>
                ))}
              </div>

              {/* Feedback texte */}
              {textFeedback && (
                <div style={{ marginTop: '7px', fontFamily: 'monospace', fontSize: '9px', fontWeight: 700, color: textFeedback.startsWith('OK') ? '#00f0ff' : '#ffb703', letterSpacing: '1px' }}>
                  {textFeedback === 'OK_Marche' && '✓ MARCHE'}
                  {textFeedback === 'OK_Course' && '✓ COURSE'}
                  {textFeedback === 'OK_Saut' && '↑ SAUT !'}
                  {textFeedback === 'OK_Arret' && '■ ARRÊT'}
                  {textFeedback === 'OK_Normal' && '◈ MODE NORMAL'}
                  {textFeedback === 'UNKNOWN' && '? COMMANDE INCONNUE'}
                </div>
              )}
            </div>

          </div>

          {/* Barre de bas */}
          <div style={{ padding: '6px 14px', borderTop: '1px solid rgba(0,240,255,0.06)', background: 'rgba(0,0,0,0.3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'monospace', fontSize: '7px', color: 'rgba(255,255,255,0.15)', letterSpacing: '1px' }}>ROBOT v2.0</span>
            <span style={{ fontFamily: 'monospace', fontSize: '7px', color: 'rgba(0,240,255,0.3)', letterSpacing: '1px' }}>FR-FR</span>
          </div>
        </div>
      </div>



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
