import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, Calendar, Clock, ChevronRight, Pin, Tag, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const blogs = [
  {
    id: 'transpobot-ai-sql',
    title: 'Concevoir TranspoBot : Traduire du langage naturel en SQL pour la gestion des transports',
    description:
      'Comment j’ai architecturé un système Text-to-SQL avec un LLM et PostgreSQL pour le transport urbain, permettant aux gestionnaires d’interroger leurs données en langage naturel sans compétences techniques.',
    content:
      '## 1. Le Défi : Rendre les données accessibles\n\nDans le secteur du transport urbain, les gestionnaires de flotte ont besoin de réponses instantanées à des questions complexes (ex: « Combien de bus sont en retard aujourd’hui ? »). Les tableaux de bord statiques manquent de flexibilité. Le but de TranspoBot était d’utiliser un modèle de langage (LLM) pour convertir directement ces questions en requêtes SQL exécutables.\n\n## 2. Architecture et Sécurité\n\nLe premier défi d’un système Text-to-SQL est la sécurité. J’ai mis en place une couche d’intégration LLM sécurisant les requêtes avant exécution.\n\n• Validation par AST : Avant exécution, la requête générée par l’IA est analysée. Si une commande destructive (DROP, DELETE) est détectée, elle est bloquée.\n\n• Connexion Read-Only : Les requêtes validées sont envoyées à la base PostgreSQL via une connexion en lecture seule.\n\n💡 Enseignement clé : Un LLM est un excellent moteur de traduction, mais la sécurité des données (Zero Trust) doit toujours rester la priorité absolue.',
    date: 'Mis à jour récemment',
    readTime: '5 min de lecture',
    tags: ['Text-to-SQL', 'IA / LLM', 'PostgreSQL', 'React', 'Node.js'],
    pinned: true,
    image: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&q=80&w=1000',
    terminalContent: `faye@system:~/TranspoBot$ npm start
[Server] Node.js backend listening on port 3000
[LLM-Engine] Prompt reçu : "Combien de bus sont en retard ?"
[LLM-Engine] Traduction SQL : "SELECT COUNT(*) FROM fleet WHERE status = 'delayed'"
[DB-Executor] Exécution Read-Only réussie. Résultat : 12 bus en retard.`,
  },
  {
    id: 'xeetali-health-pwa',
    title: 'Xéétali Health : Moderniser la gestion du don de sang avec une PWA',
    description:
      'Développement d\'une Progressive Web App (PWA) de santé pour le Centre National de Transfusion Sanguine (CNTS), optimisée pour les performances et le suivi sécurisé des données.',
    content:
      '## 1. L’enjeu : La digitalisation du don de sang\n\nLe Centre National de Transfusion Sanguine (CNTS) avait besoin d\'une solution moderne pour le suivi des dons de sang et la gestion des donneurs. L\'application devait être rapide, accessible sur mobile (sans installation via les stores) et hautement sécurisée pour traiter des données de santé.\n\n## 2. L\'approche Progressive Web App (PWA)\n\nJ\'ai opté pour une architecture PWA construite avec React, TypeScript et Vite. Ce choix technologique permettait de combiner les avantages du web (mise à jour instantanée, légèreté) avec l\'expérience d\'une application native (installation sur l\'écran d\'accueil, support hors-ligne de base).\n\n• Performance : Grâce à Vite et à l\'optimisation des assets, l\'application offre des temps de réponse instantanés, essentiels en milieu médical.\n• Expérience Utilisateur : L\'intégration d\'un thème sombre natif et de composants d\'interface fluides via Tailwind CSS garantit un confort d\'utilisation prolongé pour le personnel soignant.\n\n💡 Enseignement clé : Dans le domaine de la santé, la fiabilité et l\'accessibilité mobile sont primordiales. Les PWA représentent aujourd\'hui une alternative mature et performante aux applications natives traditionnelles.',
    date: 'Mis à jour récemment',
    readTime: '6 min de lecture',
    tags: ['React', 'TypeScript', 'PWA', 'Healthcare', 'Tailwind CSS'],
    pinned: true,
    image: 'https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&q=80&w=1000',
    terminalContent: `faye@system:~/xeetali-health$ npm run build
[vite] building for production...
✓ 85 modules transformed.
dist/index.html                   1.24 kB
dist/assets/index-[hash].js       142.30 kB
dist/assets/index-[hash].css      24.15 kB
[PWA] Service worker generated successfully.
[Lighthouse] Performance: 98 | Accessibilité: 100 | PWA: 100`,
  },
  {
    id: 'ummisco-frontend',
    title: 'UMMISCO : Concevoir une interface pour la modélisation scientifique',
    description:
      'Création d’une plateforme web frontend moderne pour l’Unité de Modélisation Mathématique et Informatique des Systèmes Complexes, facilitant l’accès aux ressources de recherche.',
    content:
      '## 1. Rendre la science accessible\n\nL\'UMMISCO (Unité de Modélisation Mathématique et Informatique des Systèmes Complexes) traite des données et des modèles hautement spécialisés. L\'objectif de ce projet frontend était de concevoir une interface utilisateur capable de présenter de manière claire et didactique les travaux de recherche, l\'organisation de l\'unité et les publications scientifiques.\n\n## 2. Développement de l\'interface\n\nDéveloppée en React, la plateforme a été pensée pour offrir une navigation fluide et intuitive. L\'accent a été mis sur la hiérarchisation de l\'information et l\'utilisation de composants visuels modernes.\n\n• Architecture Composants : Utilisation de composants React réutilisables pour assurer une cohérence visuelle sur l\'ensemble des pages (équipes de recherche, publications, actualités).\n• Design System : Implémentation d\'un système de design sur mesure avec Tailwind CSS, reflétant l\'identité institutionnelle tout en apportant une touche de modernité (micro-interactions, typographie soignée).\n\n💡 Enseignement clé : Le design d\'interfaces pour le milieu académique nécessite un équilibre délicat entre rigueur scientifique et accessibilité visuelle pour le grand public.',
    date: 'Mis à jour récemment',
    readTime: '4 min de lecture',
    tags: ['React', 'Frontend', 'Tailwind CSS', 'UI/UX', 'Web'],
    pinned: false,
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=1000',
    terminalContent: `faye@system:~/NEXUS-UMMISCO$ npm run start
> ummisco-frontend@1.0.0 start
> react-scripts start

Starting the development server...
Compiled successfully!
You can now view ummisco-frontend in the browser.`,
  },
  {
    id: 'portfolio-3d-architecture',
    title: 'Dans les coulisses de ce Portfolio : Three.js, React et Animations 3D',
    description:
      'Comment j’ai architecturé ce portfolio immersif en associant WebGL (Three.js), la gestion d\'état (Zustand) et des animations fluides (GSAP & Framer Motion).',
    content:
      '## 1. L\'ambition : Au-delà du site web classique\n\nPour ce portfolio 2026, je voulais créer plus qu\'un simple CV en ligne : une véritable expérience interactive démontrant mes compétences en développement frontend complexe. L\'idée centrale était d\'intégrer un robot 3D interactif évoluant dans un environnement cyberpunk/holographique.\n\n## 2. La pile technologique 3D\n\nL\'intégration de la 3D dans le navigateur pose de nombreux défis de performance. J\'ai utilisé `@react-three/fiber` pour lier la scène WebGL de Three.js au cycle de vie de React.\n\n• Modèle 3D et Animations : Le modèle du robot utilise une animation par squelette (Skeletal Animation). Ses mouvements (course, saut, chute) sont orchestrés dynamiquement en fonction du défilement de l\'utilisateur sur la page.\n• Synchronisation du Scroll : J\'ai utilisé `Lenis` pour un défilement fluide (smooth scroll) et `Zustand` pour partager globalement la position du scroll. Cela permet au composant 3D de réagir instantanément à la position de l\'utilisateur dans le document.\n• Bruitages et API Web Audio : Pour renforcer l\'immersion, des bruits de pas synchronisés avec l\'animation du robot sont générés via l\'API Web Audio.\n\n💡 Enseignement clé : L\'optimisation est vitale en WebGL. Le pré-chargement des modèles (`useGLTF.preload`), la limitation de la résolution des textures et la gestion stricte du canvas permettent de maintenir 60 FPS constants, même sur des appareils intermédiaires.',
    date: 'Mis à jour récemment',
    readTime: '8 min de lecture',
    tags: ['Three.js', 'React', 'Zustand', 'WebGL', 'Creative Dev'],
    pinned: false,
    image: 'https://images.unsplash.com/photo-1614729939124-032f0b56c9ce?auto=format&fit=crop&q=80&w=1000',
    terminalContent: `faye@system:~/Portfolio$ vite build
[vite] building for production...
✓ 250 modules transformed.
[Three.js] WebGL context initialized
[GLTFLoader] Robot model loaded (2.4MB, 12 bones)
[Audio] Web Audio context resumed
[Performance] Scene rendering at 60 FPS
[Lighthouse] Score: 100/100/100/100`,
  },
];

type Blog = typeof blogs[0];

export function Blogs() {
  const [selectedBlog, setSelectedBlog] = useState<Blog | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Prevent background scroll when modal is open (iOS-safe: target #root not body)
  useEffect(() => {
    const root = document.getElementById('root');
    if (selectedBlog) {
      if (root) { root.style.overflow = 'hidden'; root.style.height = '100vh'; }
      setTimeout(() => closeButtonRef.current?.focus(), 100);
    } else {
      if (root) { root.style.overflow = ''; root.style.height = ''; }
    }
    return () => {
      if (root) { root.style.overflow = ''; root.style.height = ''; }
    };
  }, [selectedBlog]);

  // Keyboard close
  useEffect(() => {
    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedBlog(null);
    };
    if (selectedBlog) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedBlog]);

  return (
    <section
      id="blogs"
      aria-labelledby="blogs-heading"
      className="min-h-screen py-16 sm:py-20 px-4 sm:px-6 lg:px-16 relative z-10"
    >
      <div className="max-w-6xl mx-auto">

        {/* Section header */}
        <div className="flex items-center gap-4 mb-12">
          <BookOpen className="w-5 h-5 text-orange-500" aria-hidden="true" />
          <h2
            id="blogs-heading"
            className="font-mono text-2xl lg:text-3xl font-bold"
          >
            <span className="text-gray-500" aria-hidden="true">$</span> ls ~/articles
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-10" role="list" aria-label="Articles de blog">
          {blogs.map((blog) => (
            <article
              key={blog.id}
              role="listitem"
            >
              <div
                role="button"
                tabIndex={0}
                aria-label={`Lire l'article : ${blog.title}`}
                onClick={() => setSelectedBlog(blog)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedBlog(blog);
                  }
                }}
                className="relative group cursor-pointer h-full flex flex-col"
              >
                {/* Iridescent border glow */}
                <div
                  className="absolute -inset-px bg-linear-to-tr from-orange-500/0 via-orange-500/0 to-orange-500/0 group-hover:from-orange-500/40 group-hover:via-yellow-500/20 group-hover:to-orange-500/40 rounded-xl z-[-1] opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-md"
                  aria-hidden="true"
                />

                <div className="h-full w-full flex flex-col bg-[#0a0a0a]/90 backdrop-blur-xl border border-orange-500/10 group-hover:border-orange-500/30 transition-colors duration-500 rounded-xl overflow-hidden shadow-2xl">

                  {/* Terminal header image */}
                  <div
                    className="relative h-48 overflow-hidden border-b border-orange-500/10 bg-bg-main"
                    aria-hidden="true"
                  >
                    {/* Traffic lights and Pinned badge */}
                    <div className="absolute top-0 left-0 w-full px-4 py-2.5 bg-[#111]/80 backdrop-blur-sm border-b border-white/5 flex items-center justify-between z-20">
                      <div className="flex gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
                        <div className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
                      </div>
                      {blog.pinned && (
                        <div className="flex items-center gap-1.5 text-orange-400 text-[10px] font-bold uppercase tracking-widest bg-orange-500/10 px-2 py-0.5 rounded shadow-[0_0_10px_rgba(249,115,22,0.2)]">
                          <Pin className="w-3 h-3" />
                          Épinglé
                        </div>
                      )}
                    </div>

                    {/* Terminal content */}
                    <div className="absolute inset-0 pt-12 px-5 pb-4 font-mono text-[10px] leading-relaxed overflow-hidden group-hover:scale-105 transition-transform duration-700 opacity-70 group-hover:opacity-100">
                      <div className="flex items-center gap-2 mb-2 text-gray-500">
                        <span className="text-orange-400 font-bold">user@system</span>
                        <span className="text-gray-600">~/articles</span>
                        <span className="text-gray-400">$</span>
                        <span className="text-gray-300">cat post.md</span>
                      </div>
                      {blog.terminalContent.split('\n').map((line, li) => {
                        let colorClass = 'text-gray-500';
                        if (line.includes('ERROR') || line.includes('Traceback'))
                          colorClass = 'text-red-400/90';
                        else if (line.includes('drwxr') || line.includes('rw-'))
                          colorClass = 'text-blue-400/80';
                        else if (line.includes('[SUCCESS]') || line.includes('[RUNNING]'))
                          colorClass = 'text-green-400/80';
                        else colorClass = 'text-orange-200/50';
                        return (
                          <div key={li} className={`${colorClass} truncate`}>
                            {line}
                          </div>
                        );
                      })}
                    </div>

                    {/* Fade overlay */}
                    <div
                      className="absolute inset-0 z-10 pointer-events-none"
                      style={{
                        background: 'linear-gradient(to bottom, transparent 20%, #0a0a0a 100%)',
                      }}
                    />
                  </div>

                  <div className="p-6 flex flex-col grow relative z-20">
                    {/* Date + read time */}
                    <div className="flex items-center gap-4 text-xs text-gray-500 font-mono mb-4">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-orange-500/70" aria-hidden="true" />
                        <time dateTime={blog.date}>{blog.date}</time>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-orange-500/70" aria-hidden="true" />
                        {blog.readTime}
                      </div>
                    </div>

                    <h3 className="text-lg font-bold text-white mb-3 leading-snug group-hover:text-orange-300 transition-colors">
                      {blog.title}
                    </h3>

                    <p className="text-gray-400 text-sm mb-6 grow leading-relaxed">
                      {blog.description}
                    </p>

                    {/* Tags */}
                    {blog.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-6" role="list" aria-label="Tags de l'article">
                        {blog.tags.map((tag) => (
                          <span
                            key={tag}
                            role="listitem"
                            className="px-2 py-1 text-[10px] font-mono rounded bg-orange-500/5 border border-orange-500/20 text-orange-200/70 group-hover:border-orange-500/40 transition-colors"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
                      <button
                        type="button"
                        onClick={() => setSelectedBlog(blog)}
                        className="inline-flex items-center gap-2 text-sm font-bold text-orange-400 group-hover:text-orange-300 transition-colors active:scale-95 cursor-pointer"
                      >
                        Lire l'article{' '}
                        <ChevronRight
                          className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* ── Blog Detail Modal ── */}
      {createPortal(
        <AnimatePresence>
          {selectedBlog && (
            <motion.div
              key="blog-modal"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 flex items-center justify-center p-2 sm:p-4 md:p-6"
              style={{ zIndex: 9999, pointerEvents: 'auto' }}
              role="dialog"
              aria-modal="true"
              aria-labelledby={`blog-modal-title-${selectedBlog.id}`}
            >
              {/* Backdrop */}
              <div
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                onClick={() => setSelectedBlog(null)}
                aria-hidden="true"
              />

              <motion.div
                initial={{ y: 50, scale: 0.95, opacity: 0 }}
                animate={{ y: 0, scale: 1, opacity: 1 }}
                exit={{ y: 20, scale: 0.95, opacity: 0 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="relative w-full max-w-3xl max-h-[90vh] overflow-hidden bg-[#0a0a0a] border border-orange-500/30 rounded-2xl shadow-[0_0_50px_rgba(249,115,22,0.1)] flex flex-col"
              >
                {/* Close Button */}
                <button
                  ref={closeButtonRef}
                  onClick={() => setSelectedBlog(null)}
                  aria-label="Fermer l'article"
                  className="absolute top-4 right-4 z-50 p-2 bg-black/50 hover:bg-orange-500/20 text-gray-400 hover:text-orange-400 rounded-full backdrop-blur-md transition-colors border border-transparent hover:border-orange-500/30 focus-visible:outline-2 focus-visible:outline-orange-400"
                >
                  <X className="w-5 h-5" />
                </button>

                {/* Hero image */}
                <div className="w-full h-40 sm:h-56 relative overflow-hidden shrink-0">
                  <div
                    className="absolute inset-0 bg-linear-to-t from-[#0a0a0a] to-transparent z-10"
                    aria-hidden="true"
                  />
                  <img
                    src={selectedBlog.image}
                    alt={`Image de couverture pour : ${selectedBlog.title}`}
                    className="w-full h-full object-cover opacity-50"
                    loading="lazy"
                  />
                  <div className="absolute bottom-6 left-6 sm:left-10 z-20">
                    <div className="flex items-center gap-4 text-xs text-gray-400 font-mono mb-3">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-orange-400" aria-hidden="true" />
                        <time dateTime={selectedBlog.date}>{selectedBlog.date}</time>
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-orange-400" aria-hidden="true" />
                        {selectedBlog.readTime}
                      </span>
                    </div>
                    <h3
                      id={`blog-modal-title-${selectedBlog.id}`}
                      className="text-2xl sm:text-3xl font-bold text-white drop-shadow-lg leading-tight"
                    >
                      {selectedBlog.title}
                    </h3>
                  </div>
                </div>

                {/* Content */}
                <div data-lenis-prevent="true" className="p-6 sm:p-10 overflow-y-auto overscroll-contain touch-pan-y scrollbar-thin scrollbar-thumb-orange-500/20">
                  <div className="space-y-4">
                    {selectedBlog.content.split('\n\n').map((paragraph, idx) => {
                      if (paragraph.startsWith('## ')) {
                        return (
                          <h4 key={idx} className="text-base sm:text-lg font-bold text-orange-400 font-mono mt-6 mb-2 flex items-center gap-2 border-b border-orange-500/20 pb-1">
                            {paragraph.replace(/^##\s+/, '')}
                          </h4>
                        );
                      }
                      if (paragraph.startsWith('💡 ') || paragraph.startsWith('✅ ')) {
                        return (
                          <div key={idx} className="p-4 rounded-lg bg-orange-500/10 border-l-4 border-orange-500 text-orange-100 text-sm sm:text-base my-4 font-sans shadow-md">
                            {paragraph}
                          </div>
                        );
                      }
                      return (
                        <p key={idx} className="text-gray-300 leading-relaxed text-sm sm:text-base">
                          {paragraph}
                        </p>
                      );
                    })}
                  </div>

                  {/* Tags */}
                  <div className="mt-10 pt-6 border-t border-orange-500/10">
                    <h4 className="text-sm font-bold text-gray-400 mb-4 uppercase tracking-widest flex items-center gap-2">
                      <Tag className="w-4 h-4" aria-hidden="true" />
                      Tags
                    </h4>
                    <div className="flex flex-wrap gap-2" role="list" aria-label="Tags de l'article">
                      {selectedBlog.tags.map((tag) => (
                        <span
                          key={tag}
                          role="listitem"
                          className="px-3 py-1.5 text-xs font-mono rounded bg-orange-500/5 border border-orange-500/20 text-orange-200"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </section>
  );
}
