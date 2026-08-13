import { useState, useRef, useEffect, type KeyboardEvent } from 'react';
import { FolderOpen, Book, Star, ExternalLink, GitFork, X, Code2, Globe, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// ── Repository list ────────────────────────────────────────────────────────
interface Repository {
  name: string;
  language: string;
  color: string;
  updated: string;
  url: string;
  private: boolean;
  timestamp?: number;
}

const now = Date.now();
const defaultRepositories: Repository[] = [
  // ── Projets récents / actifs ──
  { name: 'Portfolio', language: 'TypeScript', color: '#3178c6', updated: 'Mis à jour il y a 5h', url: 'https://github.com/ouzfeya7/Portfolio', private: false, timestamp: now - 5 * 3600 * 1000 },
  { name: 'agent-skills', language: 'Python', color: '#3572A5', updated: 'Mis à jour récemment', url: 'https://github.com/ouzfeya7/agent-skills', private: false, timestamp: now - 10 * 3600 * 1000 },
  { name: 'ouzfeya7', language: 'Markdown', color: '#083fa1', updated: 'Mis à jour récemment', url: 'https://github.com/ouzfeya7/ouzfeya7', private: false, timestamp: now - 12 * 3600 * 1000 },
  { name: 'PasswordCracker', language: 'Java', color: '#b07219', updated: 'Mis à jour la semaine dernière', url: 'https://github.com/ouzfeya7/PasswordCracker', private: false, timestamp: now - 2 * 24 * 3600 * 1000 },
  { name: 'edconnekt', language: 'TypeScript', color: '#3178c6', updated: 'Mis à jour il y a 2 sem.', url: 'https://github.com/ouzfeya7/edconnekt', private: true, timestamp: now - 14 * 24 * 3600 * 1000 },
  { name: 'Xeetali-os', language: 'TypeScript', color: '#3178c6', updated: 'Mis à jour il y a 3 sem.', url: 'https://github.com/ouzfeya7/Xeetali-os', private: true, timestamp: now - 21 * 24 * 3600 * 1000 },
  { name: 'TranspoBot', language: 'TypeScript', color: '#3178c6', updated: 'Mis à jour le mois dernier', url: 'https://github.com/ouzfeya7/TranspoBot', private: true, timestamp: now - 25 * 24 * 3600 * 1000 },
  { name: 'SETER', language: 'TypeScript', color: '#3178c6', updated: 'Mis à jour le 26 mars', url: 'https://github.com/ouzfeya7/SETER', private: true, timestamp: now - 35 * 24 * 3600 * 1000 },
  { name: 'coffre-Obsidian', language: 'Jupyter Notebook', color: '#DA5B0B', updated: 'Mis à jour le 23 juin', url: 'https://github.com/ouzfeya7/coffre-Obsidian', private: true, timestamp: now - 40 * 24 * 3600 * 1000 },
  { name: 'portfolio-khady', language: 'TypeScript', color: '#3178c6', updated: 'Mis à jour le 15 juin', url: 'https://github.com/ouzfeya7/portfolio-khady', private: true, timestamp: now - 45 * 24 * 3600 * 1000 },
  { name: 'sunu-clinique-api', language: 'Java', color: '#b07219', updated: 'Mis à jour le 12 janv.', url: 'https://github.com/ouzfeya7/sunu-clinique-api', private: true, timestamp: now - 60 * 24 * 3600 * 1000 },
  // ── Projets plus anciens (accessibles au scroll) ──
  { name: 'esp-student-portal', language: 'TypeScript', color: '#3178c6', updated: 'Mis à jour le 18 oct.', url: 'https://github.com/ouzfeya7/esp-student-portal', private: true, timestamp: now - 80 * 24 * 3600 * 1000 },
  { name: 'dakar-traffic-ml', language: 'Python', color: '#3572A5', updated: 'Mis à jour le 5 nov.', url: 'https://github.com/ouzfeya7/dakar-traffic-ml', private: false, timestamp: now - 100 * 24 * 3600 * 1000 },
  { name: 'abonnement-scolaire-app', language: 'JavaScript', color: '#f1e05a', updated: 'Mis à jour le 23 mai', url: 'https://github.com/ouzfeya7/abonnement-scolaire-app', private: true, timestamp: now - 120 * 24 * 3600 * 1000 },
  { name: 'projet-Langage-C', language: 'C', color: '#555555', updated: 'Mis à jour le 27 avr.', url: 'https://github.com/ouzfeya7/projet-Langage-C', private: false, timestamp: now - 140 * 24 * 3600 * 1000 },
  { name: 'Arahmane1007', language: 'Markdown', color: '#083fa1', updated: 'Mis à jour le 13 avr.', url: 'https://github.com/ouzfeya7/Arahmane1007', private: false, timestamp: now - 160 * 24 * 3600 * 1000 },
  { name: 'Ousmane-Faye', language: 'Markdown', color: '#083fa1', updated: 'Mis à jour le 8 avr.', url: 'https://github.com/ouzfeya7/Ousmane-Faye', private: false, timestamp: now - 180 * 24 * 3600 * 1000 },
  { name: 'mahmoodhamdi', language: 'Markdown', color: '#083fa1', updated: 'Mis à jour le 8 avr.', url: 'https://github.com/ouzfeya7/mahmoodhamdi', private: false, timestamp: now - 200 * 24 * 3600 * 1000 },
  { name: 'daaralll_bi', language: 'HTML', color: '#e34c26', updated: 'Mis à jour le 7 avr.', url: 'https://github.com/ouzfeya7/daaralll_bi', private: false, timestamp: now - 220 * 24 * 3600 * 1000 },
  { name: 'Daaral_bi', language: 'PHP', color: '#4F5D95', updated: 'Mis à jour le 7 avr.', url: 'https://github.com/ouzfeya7/Daaral_bi', private: true, timestamp: now - 240 * 24 * 3600 * 1000 },
];

// ── Pinned/featured projects ───────────────────────────────────────────────
const pinnedProjects = [
  {
    id: 'transpobot',
    name: 'TranspoBot',
    description:
      'Système de gestion de transport urbain piloté par l’IA (Text-to-SQL) permettant aux gestionnaires d’interroger les données en langage naturel.',
    longDescription:
      'TranspoBot révolutionne la façon dont les gestionnaires de flotte urbaine interagissent avec leurs données. Au lieu de naviguer dans des tableaux de bord complexes, ils peuvent poser des questions en langage naturel comme « Combien de bus sont en retard aujourd’hui ? » — le modèle LLM traduit cela en requêtes SQL exécutables sur une base PostgreSQL. Conçu avec un frontend React, un backend Node.js et une couche d’intégration LLM sécurisant les requêtes avant exécution.',
    language: 'TypeScript',
    color: '#3178c6',
    stars: 1,
    forks: 0,
    tags: ['TypeScript', 'Text-to-SQL', 'AI / LLM', 'NLP', 'React', 'Tailwind CSS', 'PostgreSQL'],
    github: 'https://github.com/ouzfeya7/TranspoBot',
    demo: 'https://transpobot-ouzfeya.onrender.com',
    image: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&q=80&w=1000',
    category: 'AI / FullStack',
  },
  {
    id: 'xeetali',
    name: 'Xéétali Health',
    description:
      'Plateforme Node Central CNTS — Solution PWA de gestion moderne et de suivi pour la santé et les banques de sang.',
    longDescription:
      'Xéétali est une solution numérique de pointe (Progressive Web App) conçue pour le Centre National de Transfusion Sanguine. Elle permet un suivi sécurisé des données de santé avec une interface optimisée pour mobile et bureau, incluant la gestion du thème sombre natif et des temps de réponse instantanés.',
    language: 'TypeScript',
    color: '#3178c6',
    stars: 1,
    forks: 0,
    tags: ['React', 'TypeScript', 'PWA', 'Healthcare', 'Vite', 'Tailwind CSS'],
    github: 'https://github.com/ouzfeya7/xeetali-health',
    demo: 'https://xeetali-health.vercel.app',
    image: 'https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&q=80&w=1000',
    category: 'Healthcare / PWA',
  },
  {
    id: 'ummisco',
    name: 'UMMISCO Frontend',
    description:
      'Plateforme web frontend pour l’Unité de Modélisation Mathématique et Informatique des Systèmes Complexes.',
    longDescription:
      'Interface utilisateur moderne et réactive développée pour UMMISCO, facilitant l’accès aux ressources de modélisation mathématique et aux données de recherche. L’application offre une navigation fluide et des composants visuels avancés pour présenter les travaux scientifiques et l’organisation de l’unité.',
    language: 'React',
    color: '#61dafb',
    stars: 0,
    forks: 0,
    tags: ['React', 'Frontend', 'Web', 'Tailwind CSS', 'UI/UX'],
    github: 'https://github.com/ouzfeya7/NEXUS-UMMISCO',
    demo: 'https://ummisco-frontend.onrender.com',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=1000',
    category: 'Frontend',
  },
  {
    id: 'portfolio',
    name: 'Portfolio',
    description:
      'Ce portfolio — design futuriste avec robot 3D interactif, animations immersives et terminal en direct. Objectif UX de niveau Awwwards.',
    longDescription:
      'Mon portfolio 2026. Une architecture complexe associant Three.js pour le WebGL, Zustand pour la gestion d’état liée au scroll, Framer Motion et GSAP pour les animations, et Lenis pour un défilement fluide. Le robot 3D interactif utilise une animation par squelette avec des mouvements basés sur la physique, synchronisée avec l’API Web Audio pour les bruits de pas. Conçu pour une accessibilité maximale et un score Lighthouse de 100.',
    language: 'TypeScript',
    color: '#3178c6',
    stars: 0,
    forks: 0,
    tags: ['React', 'TypeScript', 'Three.js', 'Tailwind CSS', 'Vite', 'GSAP', 'Framer Motion'],
    github: 'https://github.com/ouzfeya7/Portfolio',
    demo: 'https://ouzfeya.dev',
    image: 'https://images.unsplash.com/photo-1614729939124-032f0b56c9ce?auto=format&fit=crop&q=80&w=1000',
    category: 'Creative Dev',
  },
];

type Project = typeof pinnedProjects[0];

// ── Holographic tilt card ─────────────────────────────────────────────────
function HolographicCard({
  children,
  onClick,
  label,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  label?: string;
}) {
  const [transform, setTransform] = useState('');
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });
  const ref = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rotateY = ((x / rect.width) - 0.5) * 15;
    const rotateX = ((y / rect.height) - 0.5) * -15;
    setTransform(`perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`);
    setGlare({ x: (x / rect.width) * 100, y: (y / rect.height) * 100, opacity: 1 });
  };

  const handleMouseLeave = () => {
    setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
    setGlare((prev) => ({ ...prev, opacity: 0 }));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if ((e.key === 'Enter' || e.key === ' ') && onClick) {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div
      ref={ref}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={label}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`w-full h-full transition-transform duration-200 ease-out relative group z-10 ${onClick ? 'cursor-pointer' : ''}`}
      style={{ transform, transformStyle: 'preserve-3d' }}
    >
      {/* Glare overlay */}
      <div
        className="absolute inset-0 z-50 pointer-events-none rounded-lg transition-opacity duration-300"
        style={{
          opacity: glare.opacity,
          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(0, 240, 255, 0.15) 0%, transparent 60%)`,
          mixBlendMode: 'screen',
        }}
        aria-hidden="true"
      />
      <div
        className="absolute -inset-px bg-linear-to-tr from-teal-500/0 via-teal-500/0 to-teal-500/0 group-hover:from-teal-400/40 group-hover:via-yellow-400/20 group-hover:to-teal-400/40 rounded-lg z-[-1] opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm"
        aria-hidden="true"
      />
      <div
        className="h-full w-full bg-[#0a0a0a]/80 backdrop-blur-xl rounded-lg overflow-hidden border border-teal-500/10 group-hover:border-teal-500/40 transition-colors duration-500"
        style={{ transform: 'translateZ(30px)', transformStyle: 'preserve-3d' }}
      >
        {children}
      </div>
    </div>
  );
}

export function Projects() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [repoList, setRepoList] = useState<Repository[]>(defaultRepositories);
  const [isSyncing, setIsSyncing] = useState(false);

  // Synchronisation en temps réel avec l'API GitHub pour le compte ouzfeya7
  useEffect(() => {
    let isMounted = true;
    const syncGitHubRepos = async () => {
      setIsSyncing(true);
      try {
        const response = await fetch('/api/github');
        if (!response.ok) throw new Error('GitHub API error');
        const data = await response.json();
        
        if (isMounted && Array.isArray(data)) {
          const languageColors: Record<string, string> = {
            TypeScript: '#3178c6',
            JavaScript: '#f1e05a',
            Java: '#b07219',
            Python: '#3572A5',
            HTML: '#e34c26',
            CSS: '#563d7c',
            PHP: '#4F5D95',
            Go: '#00add8',
            C: '#555555',
            'C++': '#f34b7d',
            Shell: '#89e051',
            Vue: '#41b883',
            Ruby: '#701516',
            Dart: '#00B4AB',
            Markdown: '#083fa1',
            'Jupyter Notebook': '#DA5B0B',
          };

          const formatRelativeTime = (dateString: string): string => {
            const diffMs = Date.now() - new Date(dateString).getTime();
            const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
            if (diffDays === 0) {
              const diffHours = Math.max(1, Math.floor(diffMs / (1000 * 60 * 60)));
              return `Mis à jour il y a ${diffHours}h`;
            }
            if (diffDays === 1) return 'Mis à jour hier';
            if (diffDays < 7) return `Mis à jour il y a ${diffDays}j`;
            if (diffDays < 30) return `Mis à jour il y a ${Math.floor(diffDays / 7)} sem.`;
            const d = new Date(dateString);
            return `Mis à jour le ${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}`;
          };

          const fetchedRepos: Repository[] = data.map((repo: any) => ({
            name: repo.name,
            language: repo.language || 'Markdown',
            color: languageColors[repo.language] || '#888888',
            updated: formatRelativeTime(repo.updated_at),
            url: repo.html_url,
            private: repo.private,
            timestamp: new Date(repo.updated_at).getTime(),
          }));

          // Tri strictement décroissant (les plus récents en premier en haut de la liste)
          fetchedRepos.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

          setRepoList(fetchedRepos);
        }
      } catch (error) {
        console.warn('Erreur lors de la synchronisation GitHub, maintien de la liste par défaut.', error);
      } finally {
        if (isMounted) setIsSyncing(false);
      }
    };

    syncGitHubRepos();
    return () => {
      isMounted = false;
    };
  }, []);

  // Prevent background scroll when modal is open
  useEffect(() => {
    if (selectedProject) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [selectedProject]);

  // Keyboard close
  useEffect(() => {
    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    if (selectedProject) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedProject]);

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="min-h-screen py-20 px-6 lg:px-16 relative z-10"
    >
      <div className="max-w-6xl mx-auto">

        {/* Section header */}
        <div className="flex items-center gap-4 mb-12">
          <FolderOpen className="w-5 h-5 text-teal-400" aria-hidden="true" />
          <h2
            id="projects-heading"
            className="font-mono text-2xl lg:text-3xl font-bold"
          >
            <span className="text-teal-500/50" aria-hidden="true">$</span> ls ~/projects
          </h2>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-start">

          {/* ── Left — Repositories list ── */}
          <div className="w-full lg:w-[320px] shrink-0 flex flex-col">
            <div className="flex items-center gap-2 mb-5">
              <span className="text-xs font-bold tracking-widest text-teal-400/80 uppercase border-b border-teal-400/20 pb-1">
                Activité GitHub
              </span>
            </div>
            <aside
              className="w-full flex flex-col terminal-card overflow-hidden backdrop-blur-xl bg-[#0a0a0a]/60 border-teal-500/10 hover:border-teal-500/30 transition-colors duration-500"
              aria-label="Dépôts GitHub"
            >
              <div className="px-4 py-3 border-b border-teal-500/10 flex items-center justify-between bg-[#111] shrink-0">
                <div className="flex items-center gap-2 text-sm font-semibold text-gray-200">
                  <Book className="w-4 h-4 text-teal-500/70" aria-hidden="true" />
                  Dépôts
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className="flex items-center gap-1.5 text-[10px] text-teal-300 bg-teal-500/10 border border-teal-500/30 px-2 py-0.5 rounded-full font-mono"
                    title="Synchronisé en temps réel avec l'API GitHub"
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${isSyncing ? 'bg-yellow-400 animate-ping' : 'bg-teal-400 animate-pulse'}`} />
                    {isSyncing ? 'Sync...' : 'GitHub Sync'}
                  </span>
                  <span
                    className="text-xs text-teal-400 bg-teal-500/10 border border-teal-500/20 px-2 py-0.5 rounded-full font-mono"
                    aria-label={`${repoList.length} dépôts`}
                  >
                    {repoList.length}
                  </span>
                </div>
              </div>
              <ul data-lenis-prevent="true" className="divide-y divide-teal-500/10 max-h-128.75 overflow-y-scroll overscroll-contain touch-pan-y scrollbar-thin scrollbar-thumb-teal-500/20 custom-scrollbar">
                {repoList.map((repo) => (
                  <li key={repo.name}>
                    <a
                      href={repo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${repo.name} — ${repo.language} — ${repo.private ? 'Privé' : 'Public'} — ${repo.updated}`}
                      className="block px-4 py-2 hover:bg-teal-500/5 transition-colors group"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-semibold text-teal-400 group-hover:text-teal-300 group-hover:underline truncate max-w-45 transition-colors">
                          {repo.name}
                        </span>
                        <span className="flex items-center gap-1 text-[10px] border border-teal-500/20 rounded-full px-2 py-0.5 text-teal-500/70">
                          {repo.private && <Lock className="w-2.5 h-2.5" aria-hidden="true" />}
                          {repo.private ? 'Privé' : 'Public'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-500 group-hover:text-gray-400 transition-colors">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: repo.color }}
                            aria-hidden="true"
                          />
                          {repo.language}
                        </div>
                        <span>{repo.updated}</span>
                      </div>
                    </a>
                  </li>
                ))}
              </ul>
            </aside>
          </div>

          {/* ── Right — Pinned projects ── */}
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-5">
              <span className="text-xs font-bold tracking-widest text-yellow-400/80 uppercase border-b border-yellow-400/20 pb-1">
                Projets Phares
              </span>
            </div>

            <div className="grid md:grid-cols-2 gap-6" role="list" aria-label="Projets phares">
              {pinnedProjects.map((project) => (
                <div key={project.id} role="listitem" className="h-full">
                  <HolographicCard
                    onClick={() => setSelectedProject(project)}
                    label={`Voir les détails de ${project.name} — ${project.category}`}
                  >
                    <div className="p-6 flex flex-col h-full relative" style={{ transform: 'translateZ(20px)' }}>
                      {/* Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-teal-500/10 rounded-md border border-teal-500/20">
                            <FolderOpen className="w-4 h-4 text-teal-400" aria-hidden="true" />
                          </div>
                          <div>
                            <span className="font-bold text-white text-lg group-hover:text-teal-300 transition-colors block leading-tight">
                              {project.name}
                            </span>
                            <span className="text-[10px] font-mono text-gray-500">{project.category}</span>
                          </div>
                        </div>
                      </div>

                      <p className="text-gray-400 text-sm mb-5 grow leading-relaxed">
                        {project.description}
                      </p>

                      {/* Tags */}
                      <div className="flex flex-wrap gap-2 mb-6" role="list" aria-label="Technologies">
                        {project.tags.slice(0, 5).map((tag) => (
                          <span
                            key={tag}
                            role="listitem"
                            className="px-2 py-1 text-[10px] font-mono rounded bg-white/5 border border-white/10 text-teal-100/60 group-hover:border-teal-500/30 group-hover:text-teal-300 transition-colors"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* Footer */}
                      <div className="flex items-center gap-4 mt-auto pt-4 border-t border-teal-500/10 text-xs text-gray-500">
                        <div className="flex items-center gap-2 flex-1">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: project.color }}
                            aria-hidden="true"
                          />
                          <span className="group-hover:text-gray-300 transition-colors">
                            {project.language}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5" aria-label={`${project.stars} stars`}>
                          <Star className="w-3.5 h-3.5" aria-hidden="true" />
                          {project.stars}
                        </div>
                        <div className="flex items-center gap-1.5" aria-label={`${project.forks} forks`}>
                          <GitFork className="w-3.5 h-3.5" aria-hidden="true" />
                          {project.forks}
                        </div>
                        <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-teal-500/10 border border-teal-500/20 text-teal-400 text-[10px] font-mono">
                          Détails <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  </HolographicCard>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Project Detail Modal ── */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-100 flex items-center justify-center p-4 sm:p-6"
            // Accessible modal
            role="dialog"
            aria-modal="true"
            aria-labelledby={`modal-title-${selectedProject.id}`}
          >
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setSelectedProject(null)}
              aria-hidden="true"
            />

            <motion.div
              initial={{ y: 50, scale: 0.95, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 20, scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative w-full max-w-4xl max-h-[90vh] overflow-hidden bg-[#0a0a0a] border border-teal-500/30 rounded-2xl shadow-[0_0_50px_rgba(0,240,255,0.1)] flex flex-col"
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedProject(null)}
                aria-label="Fermer les détails du projet"
                className="absolute top-4 right-4 z-10 p-2 bg-black/50 hover:bg-teal-500/20 text-gray-400 hover:text-teal-400 rounded-full backdrop-blur-md transition-colors border border-transparent hover:border-teal-500/30 focus-visible:outline-2 focus-visible:outline-teal-400"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Hero image */}
              <div className="w-full h-48 sm:h-64 relative overflow-hidden shrink-0">
                <div
                  className="absolute inset-0 bg-linear-to-t from-[#0a0a0a] to-transparent z-10"
                  aria-hidden="true"
                />
                <img
                  src={selectedProject.image}
                  alt={`Capture d'écran du projet ${selectedProject.name}`}
                  className="w-full h-full object-cover opacity-60"
                  loading="lazy"
                />
                <div className="absolute bottom-6 left-6 sm:left-10 z-20">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="px-2.5 py-1 text-xs font-mono rounded bg-teal-500/20 border border-teal-500/50 text-teal-300">
                      {selectedProject.language}
                    </span>
                    <span className="px-2.5 py-1 text-xs font-mono rounded bg-orange-500/20 border border-orange-500/50 text-orange-300">
                      {selectedProject.category}
                    </span>
                  </div>
                  <h3
                    id={`modal-title-${selectedProject.id}`}
                    className="text-3xl sm:text-4xl font-bold text-white drop-shadow-lg"
                  >
                    {selectedProject.name}
                  </h3>
                </div>
              </div>

              {/* Modal body */}
              <div data-lenis-prevent="true" className="p-6 sm:p-10 overflow-y-auto overscroll-contain touch-pan-y scrollbar-thin scrollbar-thumb-teal-500/20">
                <div className="grid md:grid-cols-3 gap-10">
                  <div className="md:col-span-2 space-y-6">
                    <div>
                      <h4 className="text-lg font-bold text-teal-400 mb-3 flex items-center gap-2">
                        <Book className="w-5 h-5" aria-hidden="true" /> Aperçu
                      </h4>
                      <p className="text-gray-300 leading-relaxed text-sm sm:text-base">
                        {selectedProject.longDescription}
                      </p>
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-teal-400 mb-3 flex items-center gap-2">
                        <FolderOpen className="w-5 h-5" aria-hidden="true" /> Technologies
                      </h4>
                      <div className="flex flex-wrap gap-2" role="list" aria-label="Technologies utilisées">
                        {selectedProject.tags.map((tag) => (
                          <span
                            key={tag}
                            role="listitem"
                            className="px-3 py-1.5 text-xs font-mono rounded bg-white/5 border border-white/10 text-teal-100"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Sidebar — links */}
                  <div className="space-y-6">
                    <div className="bg-[#111] border border-teal-500/10 p-5 rounded-xl">
                      <h4 className="text-sm font-bold text-gray-400 mb-4 uppercase tracking-widest">
                        Liens
                      </h4>
                      <div className="space-y-3">
                        <a
                          href={selectedProject.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Voir le code source de ${selectedProject.name} sur GitHub (s'ouvre dans un nouvel onglet)`}
                          className="flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-teal-500/10 border border-transparent hover:border-teal-500/30 text-gray-300 hover:text-teal-400 transition-colors"
                        >
                          <Code2 className="w-5 h-5" aria-hidden="true" />
                          <span className="text-sm font-mono">Code Source</span>
                        </a>
                        {selectedProject.demo && (
                          <a
                            href={selectedProject.demo}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Voir la démo en direct de ${selectedProject.name} (s'ouvre dans un nouvel onglet)`}
                            className="flex items-center gap-3 p-3 rounded-lg bg-teal-500/10 border border-teal-500/30 hover:bg-teal-500/20 text-teal-300 transition-colors"
                          >
                            <Globe className="w-5 h-5" aria-hidden="true" />
                            <span className="text-sm font-mono">Démo en direct</span>
                          </a>
                        )}
                        {!selectedProject.demo && (
                          <p className="text-xs font-mono text-gray-600 italic px-3">
                            Démo à venir
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
