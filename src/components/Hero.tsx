import { ExternalLink, GitFork, Play, FolderOpen, ChevronDown, Download } from 'lucide-react';
import { useState, useEffect } from 'react';
import { CodeTypingBlock, type CodeLine } from './CodeTypingBlock';
import { InteractiveTerminal } from './InteractiveTerminal';

// ── Typewriter component ──────────────────────────────────────────────────
function Typewriter({
  words,
  typingSpeed = 100,
  deletingSpeed = 50,
  pauseTime = 2000,
}: {
  words: string[];
  typingSpeed?: number;
  deletingSpeed?: number;
  pauseTime?: number;
}) {
  const [text, setText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [loopNum, setLoopNum] = useState(0);

  useEffect(() => {
    // Respect reduced motion — just show the first word statically
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setText(words[0]);
      return;
    }

    let timeout: ReturnType<typeof setTimeout>;
    const i = loopNum % words.length;
    const fullText = words[i];

    if (isDeleting) {
      timeout = setTimeout(() => {
        setText(fullText.substring(0, text.length - 1));
      }, deletingSpeed);
    } else {
      timeout = setTimeout(() => {
        setText(fullText.substring(0, text.length + 1));
      }, typingSpeed);
    }

    if (!isDeleting && text === fullText) {
      timeout = setTimeout(() => setIsDeleting(true), pauseTime);
    } else if (isDeleting && text === '') {
      setIsDeleting(false);
      setLoopNum(loopNum + 1);
    }

    return () => clearTimeout(timeout);
  }, [text, isDeleting, loopNum, words, typingSpeed, deletingSpeed, pauseTime]);

  return (
    // aria-live: announces the changing text to screen readers periodically
    <span aria-live="polite" aria-atomic="true">
      {text}
      <span
        className="inline-block w-[0.6em] h-[1.1em] bg-teal-400 align-text-bottom ml-1 animate-pulse"
        aria-hidden="true"
      />
    </span>
  );
}

// ── Hero code snippet shown in the IDE card ───────────────────────────────
const heroCodeLines: CodeLine[] = [
  { tokens: [{ text: '// Bienvenue dans mon espace', className: 'text-gray-500' }] },
  {
    tokens: [
      { text: 'import ', className: 'text-teal-400' },
      { text: '{ ', className: 'text-white' },
      { text: 'Developpeur', className: 'text-yellow-300' },
      { text: ' } ', className: 'text-white' },
      { text: 'from ', className: 'text-teal-400' },
      { text: "'./univers'", className: 'text-blue-400' },
      { text: ';', className: 'text-white' },
    ],
  },
  { tokens: [{ text: '', className: '' }] },
  {
    tokens: [
      { text: 'const ', className: 'text-teal-400' },
      { text: 'Portfolio', className: 'text-white' },
      { text: ' = () => {', className: 'text-white' },
    ],
  },
  { tokens: [{ text: '  return (', className: 'text-teal-400' }] },
  {
    tokens: [
      { text: '    <', className: 'text-white' },
      { text: 'Developpeur', className: 'text-yellow-300' },
    ],
  },
  {
    tokens: [
      { text: '      nom', className: 'text-teal-300' },
      { text: '=', className: 'text-white' },
      { text: '"Ousmane Faye"', className: 'text-blue-400' },
    ],
  },
  {
    tokens: [
      { text: '      role', className: 'text-teal-300' },
      { text: '=', className: 'text-white' },
      { text: '"Ingénieur Full Stack"', className: 'text-blue-400' },
    ],
  },
  {
    tokens: [
      { text: '      passion', className: 'text-teal-300' },
      { text: '=', className: 'text-white' },
      { text: '"Conception de systèmes innovants"', className: 'text-blue-400' },
    ],
  },
  { tokens: [{ text: '    />', className: 'text-white' }] },
  { tokens: [{ text: '  );', className: 'text-teal-400' }] },
  { tokens: [{ text: '};', className: 'text-white' }] },
];

export function Hero() {
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);

  return (
    <section
      id="hero"
      aria-label="Accueil — Introduction"
      className="min-h-svh flex items-center justify-center relative overflow-hidden py-24 sm:py-32 lg:py-0"
    >
      {/* Decorative floating text — hidden from screen readers */}
      <div
        className="absolute top-16 right-32 font-mono text-xs text-teal-500/15 hidden lg:block select-none"
        aria-hidden="true"
      >
        &lt;System.Init /&gt;
      </div>
      <div
        className="absolute bottom-24 left-16 font-mono text-xs text-yellow-500/15 hidden lg:block select-none"
        aria-hidden="true"
      >
        while(alive) &#123; code() &#125;
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 xs:px-5 sm:px-8 lg:px-16 grid lg:grid-cols-2 gap-10 lg:gap-16 items-center w-full">

        {/* ── Left — Text content ── */}
        <div className="space-y-6 lg:space-y-7 text-left order-1 lg:order-1 mt-10 lg:mt-0">
          <div className="space-y-4 sm:space-y-5">

            {/* Status badge */}
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-teal-500/25 bg-teal-500/5 text-teal-400 text-[10px] sm:text-xs font-mono"
              aria-label="Statut : Disponible pour un stage en 2026"
            >
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500 shadow-[0_0_6px_rgba(0,240,255,0.8)]" />
              </span>
              DISPONIBLE POUR STAGE · 2026
            </div>

            {/* Name — h1 for SEO, one per page */}
            <h1 className="text-3xl xs:text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-none">
              <span className="block text-white mb-1">Bonjour, je suis</span>
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage: 'linear-gradient(90deg, #00f0ff 0%, #0080ff 50%, #ffb703 100%)',
                }}
              >
                Ousmane Faye
              </span>
            </h1>

            {/* Role + description */}
            {/* The Typewriter is isolated on its own line so changes in text length
                never push the static paragraph text below — no layout shift. */}
            <div className="space-y-2">
              {/* Typewriter wrapper: fixed height, text can grow horizontally only */}
              <div
                className="font-mono font-bold text-teal-400 text-base sm:text-lg"
                style={{
                  display: 'block',
                  minHeight: '1.6em',   /* Prevents height shift when text changes */
                  overflow: 'hidden',
                }}
              >
                <Typewriter
                  words={[
                    '<Dev Full Stack />',
                    '<Ingénieur React />',
                    '<Java Spring Boot />',
                    '<Résolution de problèmes />',
                  ]}
                />
              </div>

              {/* Static description — fully decoupled from the animation above */}
              <p className="text-base sm:text-lg text-gray-400 max-w-lg leading-relaxed">
                Étudiant ingénieur à{' '}
                <span className="text-white font-semibold">l'ESP Dakar</span>, je conçois des solutions
                performantes et robustes à l'intersection de l'ergonomie, de l'optimisation et de
                l'innovation.
              </p>
            </div>
          </div>

          {/* ── CTAs ── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 w-full">

            {/* Initialize OS — opens terminal */}
            <button
              onClick={() => setIsTerminalOpen(true)}
              aria-label="Ouvrir le terminal interactif"
              className="relative group cursor-pointer block sm:col-span-2 h-16 sm:h-20 text-left w-full"
            >
              <div
                className="h-full p-px transition-all duration-500 bg-linear-to-r from-teal-500/30 via-blue-500/20 to-yellow-500/30 group-hover:from-teal-400 group-hover:via-blue-500 group-hover:to-yellow-400"
                style={{
                  clipPath:
                    'polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px)',
                }}
              >
                <div
                  className="h-full relative flex items-center gap-4 px-5 bg-[#0a0a0a] group-hover:bg-[#111] transition-colors"
                  style={{
                    clipPath:
                      'polygon(15px 0, 100% 0, 100% calc(100% - 15px), calc(100% - 15px) 100%, 0 100%, 0 15px)',
                  }}
                >
                  <div className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center rounded border border-teal-500/20 bg-[#151515] group-hover:border-teal-400/60 transition-colors shrink-0">
                    <span className="text-teal-400 font-mono font-bold text-xs sm:text-sm" aria-hidden="true">
                      &gt;_
                    </span>
                  </div>
                  <div className="flex-1 w-full">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-[13px] sm:text-[15px] font-bold text-white group-hover:text-teal-400 transition-colors whitespace-nowrap">
                        Démarrer l'OS
                      </span>
                      <ExternalLink
                        className="w-3.5 h-3.5 text-gray-500 group-hover:text-teal-400 transition-colors shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="w-full bg-[#222] h-1.5 rounded-full overflow-hidden mb-1.5" role="progressbar" aria-valuenow={50} aria-valuemin={0} aria-valuemax={100} aria-label="Progression du chargement">
                      <div className="h-full bg-teal-400/80 w-1/2 group-hover:w-4/5 transition-all duration-700 ease-out relative">
                        <div className="absolute inset-0 bg-white/20 animate-pulse" aria-hidden="true" />
                      </div>
                    </div>
                    <div className="flex justify-between font-mono text-[9px] sm:text-[10px] text-gray-500">
                      <span aria-hidden="true" className="truncate">&gt; sudo boot_gui</span>
                      <span className="text-teal-500 group-hover:text-teal-400 transition-colors shrink-0 ml-2">
                        Chargement...
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </button>

            {/* GitHub button */}
            <a
              href="https://github.com/ouzfeya7"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visiter le profil GitHub d'Ousmane Faye (s'ouvre dans un nouvel onglet)"
              className="relative group cursor-pointer block h-14 sm:h-16 w-full"
            >
              <div
                className="h-full p-px transition-all duration-500 bg-[#112222] group-hover:bg-teal-500/60"
                style={{
                  clipPath:
                    'polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px)',
                }}
              >
                <div
                  className="h-full relative flex items-center gap-3 px-6 bg-[#0a0a0a] group-hover:bg-[#111] transition-colors"
                  style={{
                    clipPath:
                      'polygon(15px 0, 100% 0, 100% calc(100% - 15px), calc(100% - 15px) 100%, 0 100%, 0 15px)',
                  }}
                >
                  <GitFork
                    className="w-4 h-4 sm:w-5 sm:h-5 text-white group-hover:scale-110 group-hover:text-yellow-400 transition-all duration-300 shrink-0"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col justify-center whitespace-nowrap">
                    <div className="text-[9px] sm:text-[10px] text-gray-400 font-mono leading-tight mb-0.5">
                      Consulter mon
                    </div>
                    <div className="font-bold text-white text-[13px] sm:text-[15px] leading-tight group-hover:text-teal-300 transition-colors">
                      GitHub
                    </div>
                  </div>
                </div>
              </div>
            </a>

            {/* Download CV button */}
            <a
              href="/cv-ousmane-faye.pdf"
              download="CV-Ousmane-Faye-2026.pdf"
              aria-label="Télécharger le CV d'Ousmane Faye (PDF)"
              className="relative group cursor-pointer block h-14 sm:h-16 w-full"
            >
              <div
                className="h-full p-px transition-all duration-500 bg-[#221c11] group-hover:bg-yellow-500/60"
                style={{
                  clipPath:
                    'polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px)',
                }}
              >
                <div
                  className="h-full relative flex items-center gap-3 px-6 bg-[#0a0a0a] group-hover:bg-[#111] transition-colors"
                  style={{
                    clipPath:
                      'polygon(15px 0, 100% 0, 100% calc(100% - 15px), calc(100% - 15px) 100%, 0 100%, 0 15px)',
                  }}
                >
                  <Download
                    className="w-4 h-4 sm:w-5 sm:h-5 text-white group-hover:scale-110 group-hover:text-yellow-400 transition-all duration-300 shrink-0"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col justify-center whitespace-nowrap">
                    <div className="text-[9px] sm:text-[10px] text-gray-400 font-mono leading-tight mb-0.5">
                      Télécharger mon
                    </div>
                    <div className="font-bold text-white text-[13px] sm:text-[15px] leading-tight group-hover:text-yellow-300 transition-colors">
                      CV (PDF)
                    </div>
                  </div>
                </div>
              </div>
            </a>
          </div>

          {/* Tech badges */}
          <div className="flex flex-wrap gap-1.5 sm:gap-2 items-center" aria-label="Technologies principales">
            <span className="text-[10px] sm:text-xs font-mono text-gray-500 mr-1 hidden sm:inline-block">
              MODULES_CHARGÉS :
            </span>
            {['REACT', 'TYPESCRIPT', 'JAVA', 'SPRING BOOT', 'TAILWIND'].map((tech) => (
              <span
                key={tech}
                className="px-1.5 py-0.5 sm:px-2 sm:py-1 border border-white/5 bg-white/5 text-teal-100/70 text-[9px] sm:text-[10px] font-mono rounded hover:border-teal-500/30 hover:text-teal-400 transition-colors cursor-default"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* ── Right — IDE Code Editor ── */}
        <div className="order-2 lg:order-2 hidden sm:block" aria-hidden="true">
          <div
            className="terminal-card overflow-hidden shadow-2xl"
            style={{
              boxShadow: '0 25px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,240,255,0.08)',
            }}
          >
            {/* Title bar */}
            <div
              className="flex items-center justify-between px-4 py-2 sm:py-3 border-b border-[#232323]"
              style={{ background: '#111' }}
            >
              <div className="flex gap-1.5 sm:gap-2">
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-red-500/80" />
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-yellow-500/80" />
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-green-500/80" />
              </div>
              <div className="flex items-center gap-2 font-mono text-[10px] sm:text-xs text-gray-500">
                <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse inline-block" />
                portfolio.tsx
              </div>
              <div className="w-14" />
            </div>

            {/* Code */}
            <div
              data-lenis-prevent="true"
              className="p-4 sm:p-5 overflow-x-auto overscroll-contain touch-pan-x scrollbar-thin scrollbar-thumb-teal-500/20 relative"
              style={{ background: '#0d0d0d' }}
            >
              <div className="text-xs sm:text-sm">
                <CodeTypingBlock lines={heroCodeLines} typingSpeed={100} initialDelay={800} />
              </div>

              {/* Action buttons */}
              <div className="mt-4 sm:mt-6 flex flex-wrap items-center gap-2 sm:gap-3">
                <button
                  onClick={() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })}
                  className="group flex items-center gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-lg border border-teal-500/20 hover:border-teal-400/40 hover:bg-teal-500/5 transition-all duration-300"
                  style={{ background: 'rgba(0, 240, 255, 0.05)' }}
                >
                  <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-teal-400 group-hover:scale-110 transition-transform" aria-hidden="true" />
                  <span className="font-mono text-xs sm:text-sm text-teal-400">Exécuter profil</span>
                </button>
                <button
                  onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
                  className="group flex items-center gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-lg border border-white/10 hover:border-yellow-400/40 hover:bg-yellow-500/5 transition-all duration-300"
                >
                  <FolderOpen className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-gray-400 group-hover:text-yellow-400 transition-colors" aria-hidden="true" />
                  <span className="font-mono text-xs sm:text-sm text-gray-400 group-hover:text-yellow-400 transition-colors">
                    Projets
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-gray-600 animate-bounce"
        aria-hidden="true"
      >
        <ChevronDown className="w-5 h-5" />
      </div>

      <InteractiveTerminal isOpen={isTerminalOpen} onClose={() => setIsTerminalOpen(false)} />
    </section>
  );
}

