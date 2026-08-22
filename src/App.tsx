import { useEffect, lazy, Suspense } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RightNav } from './components/RightNav';
import { MobileNav } from './components/MobileNav';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Skills } from './components/Skills';
import { Experience } from './components/Experience';
import { Projects } from './components/Projects';
import { Blogs } from './components/Blogs';
import { Contact } from './components/Contact';
import { CustomCursor } from './components/CustomCursor';
import { ParticleNetwork } from './components/ParticleNetwork';
import { Scene3D } from './components/Scene3D';
import { Section3D } from './components/Section3D';

// ── Lazy-load the heavy 3D robot only on desktop
// This avoids loading Three.js robot model (~464KB) on mobile devices
const SpatialAnomaly = lazy(() =>
  import('./components/SpatialAnomaly').then((m) => ({ default: m.SpatialAnomaly }))
);

gsap.registerPlugin(ScrollTrigger);

// Detect if user prefers reduced motion (WCAG 2.1)
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


function App() {
  useEffect(() => {
    // ── Skip smooth scroll if user prefers reduced motion ──────────────
    if (prefersReducedMotion) return;

    const isTouchDevice = typeof window !== 'undefined' && 'ontouchstart' in window;
    
    // ── Bypass Lenis entirely on touch devices for perfect native scroll ──
    if (isTouchDevice) return;

    const lenis = new Lenis({
      duration: 1.5, // slightly longer for a smoother, premium feel
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.1,
      touchMultiplier: 2,
    });

    // ── Intercept anchor clicks for smooth scrolling ──────────────────
    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('a');
      if (target && target.hash && target.hash.startsWith('#')) {
        e.preventDefault();
        lenis.scrollTo(target.hash, { offset: 0, duration: 1.5 });
      }
    };
    document.addEventListener('click', handleAnchorClick);

    // ── Sync Lenis with GSAP ScrollTrigger ────────────────────────────
    // This is the correct integration — prevents the double-scroll conflict
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    return () => {
      document.removeEventListener('click', handleAnchorClick);
      lenis.destroy();
      gsap.ticker.remove((time) => lenis.raf(time * 1000));
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);


  return (
    <div
      className="min-h-screen relative overflow-x-hidden"
      style={{ background: '#050505', color: '#f8fafc' }}
    >
      {/* ── Custom cursor (desktop only, respects reduced motion) ── */}
      <CustomCursor />

      {/* ── Background 3D scene (stars, shooting stars) ── */}
      <Scene3D />

      {/* ── Interactive 3D robot — lazy loaded on all devices ── */}
      <Suspense fallback={null}>
        <SpatialAnomaly />
      </Suspense>

      {/* ── Background visual layers ── */}
      {/* Grid overlay */}
      <div
        className="fixed inset-0 grid-bg pointer-events-none z-0 opacity-100"
        aria-hidden="true"
      />
      {/* Orange radial glow top-left */}
      <div
        className="fixed inset-0 glow-orange pointer-events-none z-0"
        aria-hidden="true"
      />
      {/* Blue radial glow bottom-right */}
      <div
        className="fixed inset-0 glow-blue pointer-events-none z-0"
        aria-hidden="true"
      />
      {/* Particle network */}
      <ParticleNetwork />

      {/* ── Navigation ── */}
      <RightNav />
      <MobileNav />

      {/* ── Main content ── */}
      <main
        id="main-content"
        className="relative z-10 min-h-screen pb-20 md:pb-0 overflow-visible"
        // Accessibilité : label pour la zone principale
        aria-label="Contenu principal du portfolio"
      >
        <Section3D>
          <Hero />
        </Section3D>
        <Section3D>
          <About />
        </Section3D>
        <Section3D>
          <Skills />
        </Section3D>
        <Section3D>
          <Experience />
        </Section3D>
        <Section3D>
          <Projects />
        </Section3D>
        <Section3D>
          <Blogs />
        </Section3D>
        <Section3D>
          <Contact />
        </Section3D>
      </main>
    </div>
  );
}

export default App;
