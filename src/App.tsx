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

function App() {
  return (
    <div className="min-h-screen relative overflow-x-hidden" style={{ background: '#0d0d0d', color: '#fff' }}>
      <CustomCursor />
      <ParticleNetwork />
      {/* Grid overlay */}
      <div className="fixed inset-0 grid-bg pointer-events-none z-0 opacity-100"></div>
      
      {/* Orange radial glow top-left */}
      <div className="fixed inset-0 glow-orange pointer-events-none z-0"></div>
      
      {/* Blue radial glow bottom-right */}
      <div className="fixed inset-0 glow-blue pointer-events-none z-0"></div>

      <RightNav />
      <MobileNav />

      <main className="relative z-10 min-h-screen pb-20 md:pb-0">
        <Hero />
        <About />
        <Skills />
        <Experience />
        <Projects />
        <Blogs />
        <Contact />
      </main>
    </div>
  );
}

export default App;
