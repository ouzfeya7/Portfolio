import { useState, useRef, MouseEvent } from 'react';
import { FolderOpen, Book, Star, ExternalLink, GitFork } from 'lucide-react';

const repositories = [
  { name: 'Portfolio', language: 'TypeScript', color: '#3178c6', updated: 'Updated 5 hours ago', url: 'https://github.com/ouzfeya7/Portfolio', private: true },
  { name: 'TranspoBot', language: 'TypeScript', color: '#3178c6', updated: 'Updated last week', url: 'https://github.com/ouzfeya7/TranspoBot', private: true },
  { name: 'SETER', language: 'TypeScript', color: '#3178c6', updated: 'Updated on Mar 26', url: 'https://github.com/ouzfeya7/SETER', private: true },
  { name: 'edconnekt', language: 'TypeScript', color: '#3178c6', updated: 'Updated on Feb 14', url: 'https://github.com/ouzfeya7/edconnekt', private: true },
  { name: 'windsurf-project-2', language: 'JavaScript', color: '#f1e05a', updated: 'Updated on Feb 14', url: 'https://github.com/ouzfeya7/windsurf-project-2', private: true },
  { name: 'abonnement-scolaire-app', language: 'JavaScript', color: '#f1e05a', updated: 'Updated on May 23', url: 'https://github.com/ouzfeya7/abonnement-scolaire-app', private: true },
  { name: 'daaralll_bi', language: 'HTML', color: '#e34c26', updated: 'Updated on Apr 7', url: 'https://github.com/ouzfeya7/daaralll_bi', private: false },
  { name: 'Daaral_bi', language: 'PHP', color: '#4F5D95', updated: 'Updated on Apr 7', url: 'https://github.com/ouzfeya7/Daaral_bi', private: true },
];

const pinnedProjects = [
  {
    name: 'TranspoBot',
    description: 'Le projet TranspoBot est une application de gestion de transport urbain qui utilise un pattern Text-to-SQL pour permettre aux gestionnaires d\'interroger les données en langage naturel.',
    language: 'TypeScript', color: '#3178c6',
    stars: 1, forks: 0,
    tags: ['TypeScript', 'Text-to-SQL', 'AI', 'NLP', 'React', 'Tailwind CSS'],
    github: 'https://github.com/ouzfeya7/TranspoBot', demo: '#'
  },
  {
    name: 'edconnekt',
    description: 'Application éducative de suivi individuel des élèves. Plateforme pour centraliser le suivi des élèves (progression, compétences, référentiels) et faciliter le pilotage pédagogique.',
    language: 'TypeScript', color: '#3178c6',
    stars: 1, forks: 0,
    tags: ['TypeScript', 'React', 'Tailwind CSS', 'Next.js'],
    github: 'https://github.com/ouzfeya7/edconnekt', demo: '#'
  },
  {
    name: 'SETER',
    description: 'Application mobile du Train Express Régional. Permet aux usagers de planifier leurs trajets, consulter les horaires et gérer leurs abonnements de manière simplifiée.',
    language: 'TypeScript', color: '#3178c6',
    stars: 1, forks: 0,
    tags: ['TypeScript', 'React Native', 'Mobile App', 'Transport'],
    github: 'https://github.com/ouzfeya7/SETER', demo: '#'
  },
  {
    name: 'Portfolio',
    description: 'Portfolio personnel futuriste avec un robot 3D interactif, des animations avancées, un terminal interactif et une expérience utilisateur immersive.',
    language: 'TypeScript', color: '#3178c6',
    stars: 0, forks: 0,
    tags: ['React', 'TypeScript', 'Three.js', 'Tailwind CSS', 'Vite'],
    github: 'https://github.com/ouzfeya7/Portfolio', demo: '#'
  },
];

function HolographicCard({ children }: { children: React.ReactNode }) {
  const [transform, setTransform] = useState('');
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });
  const ref = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Calculate rotation (-10 to 10 degrees)
    const rotateY = ((x / rect.width) - 0.5) * 15;
    const rotateX = ((y / rect.height) - 0.5) * -15;
    
    setTransform(`perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`);
    
    // Calculate glare position
    setGlare({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100,
      opacity: 1
    });
  };

  const handleMouseLeave = () => {
    setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
    setGlare(prev => ({ ...prev, opacity: 0 }));
  };

  return (
    <div 
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="w-full h-full transition-transform duration-200 ease-out relative group z-10"
      style={{ transform, transformStyle: 'preserve-3d' }}
    >
      {/* Glare effect */}
      <div 
        className="absolute inset-0 z-50 pointer-events-none rounded-lg transition-opacity duration-300"
        style={{
          opacity: glare.opacity,
          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(0, 240, 255, 0.15) 0%, transparent 60%)`,
          mixBlendMode: 'screen',
        }}
      />
      {/* Iridescent border glow */}
      <div 
        className="absolute -inset-px bg-linear-to-tr from-teal-500/0 via-teal-500/0 to-teal-500/0 group-hover:from-teal-400/40 group-hover:via-gold-400/20 group-hover:to-teal-400/40 rounded-lg z-[-1] opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm"
      />
      <div className="h-full w-full bg-[#0a0a0a]/80 backdrop-blur-xl rounded-lg overflow-hidden border border-teal-500/10 group-hover:border-teal-500/40 transition-colors duration-500" style={{ transform: 'translateZ(30px)', transformStyle: 'preserve-3d' }}>
        {children}
      </div>
    </div>
  );
}

export function Projects() {
  return (
    <section id="projects" className="min-h-screen py-20 px-6 lg:px-16 relative z-10">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-12">
          <FolderOpen className="w-5 h-5 text-teal-400" />
          <h2 className="font-mono text-2xl lg:text-3xl font-bold">
            <span className="text-teal-500/50">$</span> ls -la ~/projects
          </h2>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          
          {/* Left — Repositories */}
          <div className="w-full lg:w-[320px] shrink-0 terminal-card overflow-hidden backdrop-blur-xl bg-[#0a0a0a]/60 border-teal-500/10 hover:border-teal-500/30 transition-colors duration-500">
            <div className="px-4 py-3 border-b border-teal-500/10 flex items-center justify-between bg-[#111]">
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-200">
                <Book className="w-4 h-4 text-teal-500/70" />
                Repositories
              </div>
              <span className="text-xs text-teal-400 bg-teal-500/10 border border-teal-500/20 px-2 py-0.5 rounded-full font-mono">
                {repositories.length}
              </span>
            </div>
            <div className="divide-y divide-teal-500/10 max-h-[520px] overflow-y-auto scrollbar-thin scrollbar-thumb-teal-500/20">
              {repositories.map((repo, i) => (
                <a key={i} href={repo.url} target="_blank" rel="noopener noreferrer"
                  className="block px-4 py-3 hover:bg-teal-500/5 transition-colors group">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-semibold text-teal-400 group-hover:text-teal-300 group-hover:underline truncate max-w-[180px] transition-colors">
                      {repo.name}
                    </span>
                    <span className="text-[10px] border border-teal-500/20 rounded-full px-2 py-0.5 text-teal-500/70">
                      {repo.private ? 'Private' : 'Public'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-500 group-hover:text-gray-400 transition-colors">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full shadow-[0_0_5px_currentColor]" style={{ backgroundColor: repo.color, color: repo.color }}></span>
                      {repo.language}
                    </div>
                    <span>{repo.updated}</span>
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* Right — Pinned Projects */}
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-5">
              <span className="text-xs font-bold tracking-widest text-gold-400/80 uppercase border-b border-gold-400/20 pb-1">Pinned Constellations</span>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              {pinnedProjects.map((project, i) => (
                <HolographicCard key={i}>
                  <div className="p-6 flex flex-col h-full relative" style={{ transform: 'translateZ(20px)' }}>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-teal-500/10 rounded-md border border-teal-500/20">
                          <FolderOpen className="w-4 h-4 text-teal-400" />
                        </div>
                        <span className="font-bold text-white text-lg group-hover:text-teal-300 transition-colors">
                          {project.name}
                        </span>
                      </div>
                    </div>

                    <p className="text-gray-400 text-sm mb-5 grow leading-relaxed">
                      {project.description}
                    </p>

                    <div className="flex flex-wrap gap-2 mb-6">
                      {project.tags.slice(0, 5).map(tag => (
                        <span key={tag} className="px-2 py-1 text-[10px] font-mono rounded bg-white/5 border border-white/10 text-teal-100/60 group-hover:border-teal-500/30 group-hover:text-teal-300 transition-colors">
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-4 mt-auto pt-4 border-t border-teal-500/10 text-xs text-gray-500">
                      <div className="flex items-center gap-2 flex-1">
                        <span className="w-2.5 h-2.5 rounded-full shadow-[0_0_5px_currentColor]" style={{ backgroundColor: project.color, color: project.color }}></span>
                        <span className="group-hover:text-gray-300 transition-colors">{project.language}</span>
                      </div>
                      <div className="flex items-center gap-1.5 hover:text-gold-400 transition-colors cursor-pointer group-hover:text-gold-400/70">
                        <Star className="w-3.5 h-3.5" />
                        {project.stars}
                      </div>
                      <div className="flex items-center gap-1.5 hover:text-gold-400 transition-colors cursor-pointer group-hover:text-gold-400/70">
                        <GitFork className="w-3.5 h-3.5" />
                        {project.forks}
                      </div>
                      <a href={project.demo !== '#' ? project.demo : project.github !== '#' ? project.github : 'https://github.com/ouzfeya7'} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-teal-500/10 border border-teal-500/20 hover:bg-teal-500/20 hover:border-teal-400 text-teal-400 transition-all z-20"
                        style={{ transform: 'translateZ(10px)' }}>
                        Demo <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </HolographicCard>
              ))}
            </div>
            <div className="flex justify-center mt-10">
              <a href="https://github.com/ouzfeya7" target="_blank" rel="noopener noreferrer"
                className="text-sm font-mono text-teal-500/70 hover:text-teal-400 flex items-center gap-2 transition-colors px-4 py-2 border border-transparent hover:border-teal-500/20 rounded-lg hover:bg-teal-500/5">
                View all repositories <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
