import { useEffect } from 'react';
import Lenis from 'lenis';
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
import { SpatialAnomaly } from './components/SpatialAnomaly';
import { Section3D } from './components/Section3D';

function App() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // https://www.desmos.com/calculator/brs54l4xou
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  return (
    <div className="min-h-screen relative overflow-x-hidden" style={{ background: '#050505', color: '#f8fafc' }}>
      <CustomCursor />
      <Scene3D />
      <SpatialAnomaly />
      <ParticleNetwork />
      {/* Grid overlay */}
      <div className="fixed inset-0 grid-bg pointer-events-none z-0 opacity-100"></div>
      
      {/* Orange radial glow top-left */}
      <div className="fixed inset-0 glow-orange pointer-events-none z-0"></div>
      
      {/* Blue radial glow bottom-right */}
      <div className="fixed inset-0 glow-blue pointer-events-none z-0"></div>

      <RightNav />
      <MobileNav />

      <main className="relative z-10 min-h-screen pb-20 md:pb-0 overflow-visible">
        <Section3D><Hero /></Section3D>
        <Section3D><About /></Section3D>
        <Section3D><Skills /></Section3D>
        <Section3D><Experience /></Section3D>
        <Section3D><Projects /></Section3D>
        <Section3D><Blogs /></Section3D>
        <Section3D><Contact /></Section3D>
      </main>
    </div>
  );
}

export default App;
