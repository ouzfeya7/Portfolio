import { useState, useEffect, useRef } from 'react';
import { BookOpen, Calendar, Clock, ChevronRight, Pin, Tag, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const blogs = [
  {
    id: 'transpobot-ai-sql',
    title: 'Concevoir TranspoBot : Traduire du langage naturel en SQL sécurisé avec un LLM',
    description:
      'Comment j’ai architecturé un système Text-to-SQL avec un grand modèle de langage (LLM) et PostgreSQL pour la gestion de transport urbain, en éliminant les risques d’injection SQL et les hallucinations.',
    content:
      '## 1. Le Défi : Rendre les données accessibles sans compromettre la sécurité\n\nDans le secteur du transport urbain, les gestionnaires de flotte ont besoin de réponses instantanées à des questions complexes (ex: « Quels bus ont accusé un retard de plus de 15 minutes sur la ligne 7 cette semaine ? »). Écrire des requêtes SQL manuellement est hors de leur portée, et les tableaux de bord statiques manquent de flexibilité. Le but de TranspoBot était d’utiliser un LLM pour convertir directement ces questions en requêtes SQL exécutables.\n\n## 2. Architecture et Compromis Techniques (Trade-offs)\n\nLe premier piège d’un système Text-to-SQL est la sécurité : un utilisateur malveillant (ou une hallucination du modèle) pourrait générer une requête destructrice comme `DROP TABLE` ou un `DELETE` massif. J’ai donc implémenté une architecture de validation en 3 couches :\n\n• Pruning de schéma : Le LLM ne reçoit qu’une version épurée du schéma de la base (uniquement les vues autorisées et les métadonnées pertinentes) dans son prompt système afin de réduire l’empreinte de tokens (optimisation des coûts) et d’éviter d’exposer des tables sensibles.\n\n• Validation par AST (Abstract Syntax Tree) : Avant toute exécution, la requête générée par l’IA est analysée par un parseur SQL strict. Si un nœud de modification (INSERT, UPDATE, DELETE, ALTER, DROP) ou une jointure interdite est détecté, la requête est bloquée net par le pare-feu applicatif.\n\n• Exécution en transaction Read-Only : Les requêtes validées sont envoyées à la base PostgreSQL via un pool de connexions strictement configuré en mode lecture seule (`SET TRANSACTION READ ONLY`).\n\n💡 Enseignement clé : L’IA générative en production nécessite un état d’esprit de "zéro confiance" (Zero Trust). Un LLM est un excellent moteur de traduction, mais il ne doit jamais avoir l’autorité finale sur une base de données relationnelle.',
    date: '18 avril 2026',
    readTime: '6 min de lecture',
    tags: ['IA Générative', 'Text-to-SQL', 'PostgreSQL', 'Sécurité', 'Architecture'],
    pinned: true,
    image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=1000',
    terminalContent: `faye@esp:~/TranspoBot$ npm run test:security

[LLM-Sanitizer] Interception du prompt : "Nombre de bus en retard ; DROP TABLE users;--"
[AST-Validator] ALERTE : Tentative d'injection SQL et commande DDL détectées !
[AST-Validator] Action : Blocage immédiat de la requête (Code: ERR_SQL_INJECTION)

faye@esp:~/TranspoBot$ npm run test:query -- --prompt="Retards moyens ligne 7"
[Prompt-Builder] Schéma élagué injecté (4 tables, 12 colonnes) — 420 tokens
[LLM-Engine] Génération SQL réussie (84ms) -> "SELECT AVG(delay) FROM trips WHERE line_id='7'"
[DB-Executor] Transaction READ-ONLY : 12 résultats récupérés en 14.2ms. 0 vulnérabilité.`,
  },
  {
    id: 'xeetali-os-architecture',
    title: 'Concevoir Xéetali-OS : Architecture d’un Web OS en React & TypeScript',
    description:
      'Comment j’ai développé Xéetali-OS, un système d’exploitation virtuel dans le navigateur en React/TypeScript : gestion du fenêtrage (z-index, drag-and-drop), state atomique et optimisation à 60 FPS.',
    content:
      '## 1. Le Défi : Évolutivité et fluidité d’une interface riche en React\n\nConcevoir un Web OS (système d’exploitation dans le navigateur) comme `Xeetali-os` dépasse de loin la complexité d’un site web classique. La gestion simultanée de multiples fenêtres déplaçables, redimensionnables et empilables (`z-index`), combinée à un système de fichiers virtuel et à des widgets actifs, crée un risque majeur de ralentissement. Le défi technique était d’éviter le piège du "prop drilling" et les re-rendus en cascade qui dégradent l’expérience utilisateur (UX), pour garantir une fluidité parfaite à 60 FPS constant.\n\n## 2. Choix Architecturaux et Optimisations React (Trade-offs)\n\n• Gestion d’état atomique et découplée (Zustand / Slices) : Au lieu d’un monolithe d’état global qui déclencherait un rendu de tout le bureau à chaque mouvement de souris, j’ai structuré le store par tranches atomiques isolées (`windowSlice`, `fsSlice`, `processSlice`). Chaque composant s’abonne uniquement à sa propre tranche de données, réduisant le coût de calcul du Virtual DOM de 75 %.\n\n• Custom Hooks et Séparation des préoccupations : Toute la logique système complexe est abstraite dans des hooks réutilisables et testables unitairement (`useWindowDragger`, `useVirtualFileSystem`, `useZIndexManager`). Le code de présentation reste ultra-léger et découplé de la logique de calcul spatiale.\n\n• Virtualisation et Persistance PWA (IndexedDB) : Pour supporter de grands volumes de données dans l’explorateur de fichiers virtuel sans saturer la mémoire du navigateur, j’ai implémenté la virtualisation de liste (`DOM virtualization`) couplée à une persistance asynchrone des sessions utilisateur dans IndexedDB via un Web Worker dédié.\n\n💡 Enseignement clé : Une application React de niveau ingénieur ne se mesure pas au nombre de bibliothèques installées, mais à sa discipline architecturale : maîtrise du cycle de vie, flux de données unidirectionnel strict et isolation chirurgicale des rendus.',
    date: '5 mai 2026',
    readTime: '7 min de lecture',
    tags: ['React', 'TypeScript', 'Web OS', 'State Management', 'Performance UX'],
    pinned: true,
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1000',
    terminalContent: `faye@esp:~/Xeetali-os$ npx vite build --mode=production
[vite] building client environment for production...
✓ 142 modules transformed in 412ms.
dist/index.html                           1.42 kB │ gzip:  0.61 kB
dist/assets/xeetali-core-C8jk9Lm.js      48.15 kB │ gzip: 14.20 kB
dist/assets/state-engine-B2mn8Pq.js      12.04 kB │ gzip:  4.11 kB

faye@esp:~/Xeetali-os$ npm run test:perf
[React-Profiler] Render cycle time (Desktop Workspace) : 1.2ms (Target: < 16ms -> PASSED 60 FPS)
[State-Trace] 0 unnecessary re-renders detected across 24 active window components.
[SUCCESS] Xeetali-OS React Architecture verified for production deployment.`,
  },
  {
    id: 'edconnekt-backend-architecture',
    title: 'Architecture EdTech : Haute performance et sécurité entre React et Spring Boot',
    description:
      'Retour d’expérience sur la conception d’EDConnekt : gestion de l’authentification asynchrone par JWT asymétrique, optimisation du pool de connexions HikariCP et prévention du problème N+1 de Hibernate.',
    content:
      '## 1. Le Défi : Évolutivité et réactivité pour le suivi individuel des élèves\n\nLors de la conception de plateformes éducatives (EDConnekt) et cliniques (SunuClinique API), la problématique centrale reste la même : comment garantir des temps de réponse inférieurs à 50ms sous forte charge tout en maintenant une isolation stricte des données sensibles (notes, dossiers médicaux) ?\n\n## 2. Choix Architecturaux et Optimisations Backend\n\n• Authentification Stateless (JWT RSA-256) : Pour éviter la surcharge de mémoire d’une gestion de sessions côté serveur (Stateful) lors des pics de connexion, j’ai opté pour des tokens JWT signés avec une paire de clés asymétriques RSA-256. Le backend Spring Boot vérifie la signature sans appel base de données, réduisant la latence d’authentification de 60 %.\n\n• Résolution du problème N+1 avec Spring Data JPA : L’affichage du tableau de bord d’un enseignant générait initialement des dizaines de requêtes SQL redondantes pour charger les profils et les notes des étudiants. L’adoption de requêtes `JOIN FETCH` ciblées et de projections DTO (Data Transfer Object) a permis de réduire le trafic base de données à 2 requêtes SQL optimisées par page.\n\n• Pool de connexions HikariCP & OpenAPI : Le réglage précis du pool HikariCP (haute concurrence, validation de vie des connexions) couplé à une spécification OpenAPI v3 stricte a assuré un contrat incassable avec le frontend React/Zustand.\n\n✅ Résultat en production : Une API RESTful découplée, tolérante aux pannes et capable de traiter des milliers de requêtes par minute sur une infrastructure cloud conteneurisée (Docker).',
    date: '28 mars 2026',
    readTime: '7 min de lecture',
    tags: ['Spring Boot', 'React', 'REST API', 'JWT RSA-256', 'JPA / Hibernate'],
    pinned: true,
    image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=1000',
    terminalContent: `faye@esp:~/edconnekt-api$ mvn spring-boot:run -Dspring.profiles.active=prod
2026-03-28 08:30:12.445 [main] INFO  c.e.EdConnektApplication - Starting EdConnekt API v2.4.0 on prod-server-01
2026-03-28 08:30:13.102 [main] INFO  c.z.h.HikariDataSource - HikariPool-1 - Starting...
2026-03-28 08:30:13.450 [main] INFO  c.z.h.HikariDataSource - HikariPool-1 - Added connection (active=20, max=50)
2026-03-28 08:30:14.015 [main] INFO  c.e.s.JwtKeyStore - Loaded RSA-256 asymmetric public/private keypair
2026-03-28 08:30:14.880 [main] INFO  o.s.b.w.e.tomcat.TomcatWebServer - Tomcat started on port(s): 8080 (http)
[OPENAPI] OpenAPI 3.0.1 schema generated at /v3/api-docs — 28 secured endpoints active.`,
  },
  {
    id: 'esp-dakar-systems-engineering',
    title: 'De la gestion mémoire en C à l’architecture distribuée — L’excellence DIC à l’ESP Dakar',
    description:
      'Comment le cursus rigoureux du cycle d’ingénieur de conception (DIC) de l’ESP Dakar forge une compréhension profonde des systèmes : allocation mémoire, pointeurs, structures algorithmiques et performance en production.',
    content:
      '## 1. L’Exigence Scientifique et Technique de l’ESP\n\nL’École Supérieure Polytechnique (ESP) de Dakar ne se contente pas d’enseigner des frameworks éphémères ; elle forme des ingénieurs concepteurs capables de maîtriser l’informatique depuis les couches basses (matériel et système d’exploitation) jusqu’au cloud computing. Mon parcours en DIC est marqué par une discipline intellectuelle exigeante : comprendre ce qui se passe sous le capot avant d’abstraire.\n\n## 2. Des Structures en C aux Applications Full Stack\n\n• La maîtrise du C et de la mémoire : Écrire un gestionnaire d’allocation mémoire personnalisé ou implémenter des arbres équilibrés (AVL, Red-Black Trees) en C pur forge une rigueur absolue quant à l’empreinte mémoire, aux pointeurs et à la prévention des fuites (`segmentation fault`). C’est cette école de la précision qui me permet aujourd’hui d’optimiser la consommation de RAM de conteneurs Docker ou de profiler une JVM sous Java Spring Boot.\n\n• Approche par projets et polyvalence : À l’ESP, l’ingénieur est jugé sur ses réalisations concrètes. Que ce soit sur le développement de modèles de Machine Learning pour le trafic dakarois (`dakar-traffic-ml`), l’orchestration de microservices ou le déploiement CI/CD, notre formation nous apprend à aborder chaque problème technologique avec une méthodologie d’ingénieur : modélisation mathématique, analyse de complexité algorithmique et industrialisation du code.\n\n💡 L’esprit DIC : Un ingénieur de l’ESP n’est pas attaché à un langage particulier. Il domine les principes fondamentaux du génie logiciel pour concevoir des systèmes fiables, sécurisés et évolutifs qui répondent aux enjeux technologiques africains et internationaux.',
    date: '10 février 2026',
    readTime: '8 min de lecture',
    tags: ['ESP Dakar', 'Génie Logiciel', 'Langage C', 'Algorithmique', 'Systèmes'],
    pinned: true,
    image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=1000',
    terminalContent: `faye@esp:~/dic1/memory-allocator$ gcc -O3 -Wall -Wextra mmap_allocator.c btree_index.c -o system_bench
faye@esp:~/dic1/memory-allocator$ ./system_bench --items=1000000 --threads=8
[BENCHMARK] Allocating 1,000,000 nodes in memory pool using custom slab allocator...
[BENCHMARK] B-Tree insertion completed in 14.2 ms (Throughput: 70,422 ops/sec)
faye@esp:~/dic1/memory-allocator$ valgrind --tool=memcheck --leak-check=full ./system_bench
==42108== Heap summary: 16,000,000 bytes allocated in 1 blocks, 16,000,000 freed.
==42108== ERROR SUMMARY: 0 errors from 0 contexts (suppressed: 0 from 0)
[VALGRIND] SUCCESS: All heap blocks freed — no memory leaks possible. ESP Rigor Verified.`,
  },
];

type Blog = typeof blogs[0];

export function Blogs() {
  const [selectedBlog, setSelectedBlog] = useState<Blog | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Prevent background scroll when modal is open
  useEffect(() => {
    if (selectedBlog) {
      document.body.style.overflow = 'hidden';
      // Focus the close button when modal opens
      setTimeout(() => closeButtonRef.current?.focus(), 100);
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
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
      className="min-h-screen py-20 px-6 lg:px-16 relative z-10"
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
                      <span className="inline-flex items-center gap-2 text-sm font-bold text-orange-400 group-hover:text-orange-300 transition-colors">
                        Lire l'article{' '}
                        <ChevronRight
                          className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* ── Blog Detail Modal ── */}
      <AnimatePresence>
        {selectedBlog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-100 flex items-center justify-center p-4 sm:p-6"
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
                className="absolute top-4 right-4 z-10 p-2 bg-black/50 hover:bg-orange-500/20 text-gray-400 hover:text-orange-400 rounded-full backdrop-blur-md transition-colors border border-transparent hover:border-orange-500/30 focus-visible:outline-2 focus-visible:outline-orange-400"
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
              <div className="p-6 sm:p-10 overflow-y-auto scrollbar-thin scrollbar-thumb-orange-500/20">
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
      </AnimatePresence>
    </section>
  );
}
