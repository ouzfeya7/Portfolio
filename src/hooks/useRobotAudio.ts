import { useEffect, useRef, useState, useCallback } from 'react';

/**
 * useRobotAudio v4.0 — Sons de robot authentiques (100% procédural)
 * ══════════════════════════════════════════════════════════════════
 *
 * Design sonore inspiré : Boston Dynamics Atlas, Titanfall, Horizon Zero Dawn
 *
 * Chaque son est un composite multi-couches :
 *  • IMPACT     — Clank métallique lourd (60-200 Hz fondamentale)
 *  • SERVO      — Gémissement de servomoteur (whirr mécanique)
 *  • HYDRAULIC  — Piston hydraulique (psshh/clack)
 *  • CHASSIS    — Résonance du corps métallique (vibration lourde)
 *  • SUB-BASS   — Onde sinusoïdale sub (ressenti physique du poids)
 *
 * Tout est procédural — 0 fichier audio requis.
 * Robot : ~120 kg, pieds titane, actuateurs hydrauliques
 */

type StepType = 'walk' | 'run';
type Foot = 'left' | 'right';

// ─── Utilitaire : créer du bruit blanc/rose ──────────────────────────────────
function createNoiseBuffer(ctx: AudioContext, duration: number): AudioBuffer {
  const len = Math.ceil(ctx.sampleRate * duration);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buf;
}

// ─── Utilitaire : créer une impulsion métallique ─────────────────────────────
function createMetalBurst(ctx: AudioContext, duration: number): AudioBuffer {
  const len = Math.ceil(ctx.sampleRate * duration);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    // Impulsion exponentielle décroissante + harmoniques métalliques
    const t = i / ctx.sampleRate;
    const decay = Math.exp(-t * 30);
    const metal = Math.sin(t * 1400) * 0.3 + Math.sin(t * 2900) * 0.2 + Math.sin(t * 4100) * 0.1;
    data[i] = (Math.random() * 0.4 + metal) * decay;
  }
  return buf;
}

export function useRobotAudio() {
  const [isMuted, setIsMuted] = useState(true);

  const ctxRef     = useRef<AudioContext | null>(null);
  const masterGain = useRef<GainNode | null>(null);
  const compressor = useRef<DynamicsCompressorNode | null>(null);
  const loaded     = useRef(false);

  // Anti-double-trigger
  const lastStepTime = useRef(0);
  const lastFoot     = useRef<Foot>('right');
  const stepCount    = useRef(0);

  // ─── Init Audio Context ─────────────────────────────────────────────────
  const ensureCtx = useCallback(() => {
    if (!ctxRef.current) {
      const Ctx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new Ctx();

      // Compresseur agressif pour le punch
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -12;
      comp.knee.value = 6;
      comp.ratio.value = 6;
      comp.attack.value = 0.002;
      comp.release.value = 0.1;

      const master = ctx.createGain();
      master.gain.value = 0.9;

      comp.connect(master);
      master.connect(ctx.destination);

      ctxRef.current = ctx;
      masterGain.current = master;
      compressor.current = comp;
    }
    if (ctxRef.current.state === 'suspended') ctxRef.current.resume();
    return ctxRef.current;
  }, []);

  const loadSounds = useCallback(async () => {
    if (loaded.current) return;
    ensureCtx();
    loaded.current = true;
    console.log('[RobotAudio] 🤖 v4.0 — Heavy procedural engine ready');
  }, [ensureCtx]);

  // ═══════════════════════════════════════════════════════════════════════════
  //  FOOTSTEP — Son de pas robotique lourd
  // ═══════════════════════════════════════════════════════════════════════════
  const triggerStep = useCallback((
    type: StepType,
    foot?: Foot,
    velocity: number = 0.7
  ) => {
    if (isMuted) return;
    const ctx = ctxRef.current;
    const output = compressor.current;
    if (!ctx || !output) return;

    // Cooldown
    const now = performance.now();
    if (now - lastStepTime.current < 100) return;
    lastStepTime.current = now;

    const actualFoot = foot ?? (lastFoot.current === 'left' ? 'right' : 'left');
    lastFoot.current = actualFoot;
    stepCount.current++;

    const vel = Math.max(0.3, Math.min(1, velocity));
    const isRun = type === 'run';
    const t = ctx.currentTime;
    const pan = actualFoot === 'left' ? -0.3 : 0.3;

    // ── LAYER 1 : Sub-bass impact (le POIDS du robot) ─────────────────
    {
      const freq = 55 + Math.random() * 20; // ~60 Hz
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * (isRun ? 1.1 : 1), t);
      osc.frequency.exponentialRampToValueAtTime(30, t + 0.15);

      const g = ctx.createGain();
      const vol = (isRun ? 0.55 : 0.4) * vel;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

      const p = ctx.createStereoPanner();
      p.pan.value = pan * 0.3;

      osc.connect(g);
      g.connect(p);
      p.connect(output);
      osc.start(t);
      osc.stop(t + 0.2);
    }

    // ── LAYER 2 : Impact métallique (CLANK) ───────────────────────────
    {
      const metalBuf = createMetalBurst(ctx, 0.12);
      const src = ctx.createBufferSource();
      src.buffer = metalBuf;
      src.playbackRate.value = (isRun ? 1.3 : 1.0) + (Math.random() - 0.5) * 0.3;

      // Filtre pour caractère métallique
      const bp = ctx.createBiquadFilter();
      bp.type = 'peaking';
      bp.frequency.value = 800 + Math.random() * 600;
      bp.Q.value = 2;
      bp.gain.value = 8;

      const g = ctx.createGain();
      const vol = (isRun ? 0.6 : 0.45) * vel;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);

      const p = ctx.createStereoPanner();
      p.pan.value = pan;

      src.connect(bp);
      bp.connect(g);
      g.connect(p);
      p.connect(output);
      src.start(t);
    }

    // ── LAYER 3 : Résonance chassis (RING métallique lourd) ───────────
    {
      const noiseBuf = createNoiseBuffer(ctx, 0.3);
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;

      // Double résonateur = son de plaque métallique épaisse
      const r1 = ctx.createBiquadFilter();
      r1.type = 'bandpass';
      r1.frequency.value = 280 + Math.random() * 120;
      r1.Q.value = 18 + Math.random() * 8;

      const r2 = ctx.createBiquadFilter();
      r2.type = 'bandpass';
      r2.frequency.value = 650 + Math.random() * 200;
      r2.Q.value = 14;

      const g1 = ctx.createGain();
      g1.gain.setValueAtTime(0.25 * vel, t);
      g1.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.12 * vel, t);
      g2.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

      src.connect(r1); r1.connect(g1); g1.connect(output);
      src.connect(r2); r2.connect(g2); g2.connect(output);
      src.start(t);
      src.stop(t + 0.35);
    }

    // ── LAYER 4 : Servo whirr (mouvement mécanique) ──────────────────
    {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      const baseF = 2800 + Math.random() * 1200;
      const dur = isRun ? 0.05 : 0.09;
      osc.frequency.setValueAtTime(baseF * 0.7, t);
      osc.frequency.linearRampToValueAtTime(baseF, t + dur * 0.4);
      osc.frequency.linearRampToValueAtTime(baseF * 0.5, t + dur);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = baseF;
      bp.Q.value = 12;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.06 * vel, t + 0.003);
      g.gain.linearRampToValueAtTime(0.06 * vel, t + dur * 0.7);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);

      osc.connect(bp);
      bp.connect(g);
      g.connect(output);
      osc.start(t);
      osc.stop(t + dur + 0.01);
    }

    // ── LAYER 5 : Click hydraulique (piston d'actuateur) ─────────────
    if (Math.random() < 0.7) {
      const delay = 0.01 + Math.random() * 0.015;
      const clickT = t + delay;

      // Burst de bruit très court = click mécanique
      const clickBuf = createNoiseBuffer(ctx, 0.02);
      const src = ctx.createBufferSource();
      src.buffer = clickBuf;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 2000 + Math.random() * 2000;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.18 * vel, clickT);
      g.gain.exponentialRampToValueAtTime(0.001, clickT + 0.015);

      const p = ctx.createStereoPanner();
      p.pan.value = pan * 0.5;

      src.connect(hp);
      hp.connect(g);
      g.connect(p);
      p.connect(output);
      src.start(clickT);
      src.stop(clickT + 0.025);
    }

  }, [isMuted]);

  // ═══════════════════════════════════════════════════════════════════════════
  //  JUMP / LAND / DASH — Sons procéduraux robotiques
  // ═══════════════════════════════════════════════════════════════════════════
  const playSound = useCallback((type: 'jump' | 'land' | 'dash' | 'glitch') => {
    if (isMuted) return;
    const ctx = ctxRef.current;
    const output = compressor.current;
    if (!ctx || !output) return;

    const t = ctx.currentTime;

    if (type === 'jump') {
      // ── JUMP : Compression hydraulique + propulsion ──────────────────
      // Sub whoosh ascendant
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(50, t);
      osc.frequency.exponentialRampToValueAtTime(200, t + 0.15);
      osc.frequency.exponentialRampToValueAtTime(80, t + 0.4);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.5, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
      osc.connect(g); g.connect(output);
      osc.start(t); osc.stop(t + 0.45);

      // Burst pneumatique (air comprimé)
      const noiseBuf = createNoiseBuffer(ctx, 0.25);
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1500, t);
      bp.frequency.exponentialRampToValueAtTime(4000, t + 0.08);
      bp.frequency.exponentialRampToValueAtTime(800, t + 0.25);
      bp.Q.value = 3;
      const gn = ctx.createGain();
      gn.gain.setValueAtTime(0.35, t);
      gn.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      src.connect(bp); bp.connect(gn); gn.connect(output);
      src.start(t); src.stop(t + 0.3);

      // Servo rapide (moteurs qui s'activent)
      const servo = ctx.createOscillator();
      servo.type = 'sawtooth';
      servo.frequency.setValueAtTime(2000, t);
      servo.frequency.linearRampToValueAtTime(5000, t + 0.1);
      servo.frequency.linearRampToValueAtTime(3000, t + 0.2);
      const sbp = ctx.createBiquadFilter();
      sbp.type = 'bandpass'; sbp.frequency.value = 3500; sbp.Q.value = 10;
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.08, t);
      sg.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      servo.connect(sbp); sbp.connect(sg); sg.connect(output);
      servo.start(t); servo.stop(t + 0.25);

      // Click mécanique de lancement
      const clickBuf = createMetalBurst(ctx, 0.04);
      const cs = ctx.createBufferSource();
      cs.buffer = clickBuf;
      cs.playbackRate.value = 1.5;
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(0.4, t);
      cg.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
      cs.connect(cg); cg.connect(output);
      cs.start(t);
    }

    else if (type === 'land') {
      // ── LAND : Impact lourd au sol + onde de choc ────────────────────
      // Sub-bass massif (le sol tremble)
      const sub = ctx.createOscillator();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(45, t);
      sub.frequency.exponentialRampToValueAtTime(20, t + 0.35);
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.7, t);
      sg.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
      sub.connect(sg); sg.connect(output);
      sub.start(t); sub.stop(t + 0.45);

      // Impact métallique puissant
      const metalBuf = createMetalBurst(ctx, 0.2);
      const ms = ctx.createBufferSource();
      ms.buffer = metalBuf;
      ms.playbackRate.value = 0.7; // Plus grave = plus lourd
      const pk = ctx.createBiquadFilter();
      pk.type = 'peaking'; pk.frequency.value = 400; pk.Q.value = 2; pk.gain.value = 10;
      const mg = ctx.createGain();
      mg.gain.setValueAtTime(0.65, t);
      mg.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      ms.connect(pk); pk.connect(mg); mg.connect(output);
      ms.start(t);

      // Résonance structurelle longue (tout le châssis vibre)
      const noiseBuf = createNoiseBuffer(ctx, 0.5);
      const ns = ctx.createBufferSource();
      ns.buffer = noiseBuf;
      const r = ctx.createBiquadFilter();
      r.type = 'bandpass'; r.frequency.value = 200 + Math.random() * 100; r.Q.value = 25;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.3, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      ns.connect(r); r.connect(ng); ng.connect(output);
      ns.start(t); ns.stop(t + 0.5);

      // Debris/scrape (petits morceaux qui rebondissent)
      const debBuf = createNoiseBuffer(ctx, 0.15);
      const ds = ctx.createBufferSource();
      ds.buffer = debBuf;
      const dhp = ctx.createBiquadFilter();
      dhp.type = 'highpass'; dhp.frequency.value = 3000;
      const dg = ctx.createGain();
      dg.gain.setValueAtTime(0, t + 0.03);
      dg.gain.linearRampToValueAtTime(0.15, t + 0.05);
      dg.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      ds.connect(dhp); dhp.connect(dg); dg.connect(output);
      ds.start(t + 0.03); ds.stop(t + 0.2);
    }

    else if (type === 'dash') {
      // ── DASH : Boost de propulsion ──────────────────────────────────
      // Whoosh rapide
      const noiseBuf = createNoiseBuffer(ctx, 0.3);
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(500, t);
      bp.frequency.exponentialRampToValueAtTime(6000, t + 0.05);
      bp.frequency.exponentialRampToValueAtTime(300, t + 0.3);
      bp.Q.value = 2;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.45, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      src.connect(bp); bp.connect(g); g.connect(output);
      src.start(t); src.stop(t + 0.35);

      // Sub thump
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(80, t);
      osc.frequency.exponentialRampToValueAtTime(30, t + 0.15);
      const og = ctx.createGain();
      og.gain.setValueAtTime(0.4, t);
      og.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      osc.connect(og); og.connect(output);
      osc.start(t); osc.stop(t + 0.2);

      // Servo burst
      const servo = ctx.createOscillator();
      servo.type = 'sawtooth';
      servo.frequency.setValueAtTime(4000, t);
      servo.frequency.exponentialRampToValueAtTime(1500, t + 0.12);
      const sbp = ctx.createBiquadFilter();
      sbp.type = 'bandpass'; sbp.frequency.value = 3000; sbp.Q.value = 8;
      const sg2 = ctx.createGain();
      sg2.gain.setValueAtTime(0.07, t);
      sg2.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      servo.connect(sbp); sbp.connect(sg2); sg2.connect(output);
      servo.start(t); servo.stop(t + 0.15);
    }
  }, [isMuted]);

  // ─── Toggle SFX ─────────────────────────────────────────────────────────
  const handleToggleMute = useCallback(() => {
    const next = !isMuted;
    setIsMuted(next);
    if (!next) {
      ensureCtx();
      loadSounds();
    }
  }, [isMuted, ensureCtx, loadSounds]);

  useEffect(() => {
    return () => { ctxRef.current?.close(); };
  }, []);

  return {
    triggerStep,
    playSound,
    isMuted,
    setIsMuted: handleToggleMute,
    loadSounds,
  };
}
