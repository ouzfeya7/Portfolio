import { ExternalLink, GitFork, Play, FolderOpen, ChevronDown } from 'lucide-react';
import { useState, useEffect } from 'react';
import { CodeTypingBlock, type CodeLine } from './CodeTypingBlock';
import { InteractiveTerminal } from './InteractiveTerminal';

function Typewriter({ words, typingSpeed = 100, deletingSpeed = 50, pauseTime = 2000 }: { words: string[], typingSpeed?: number, deletingSpeed?: number, pauseTime?: number }) {
  const [text, setText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [loopNum, setLoopNum] = useState(0);

  useEffect(() => {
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
    <>
      {text}
      <span className="inline-block w-[0.6em] h-[1.1em] bg-teal-400 align-text-bottom ml-1 animate-pulse"></span>
    </>
  );
}

  const heroCodeLines: CodeLine[] = [
  { tokens: [ {text: "// Welcome to my workspace", className: "text-gray-500"} ] },
  { tokens: [ {text: "import ", className: "text-teal-400"}, {text: "{ ", className: "text-white"}, {text: "Developer", className: "text-gold-400"}, {text: " } ", className: "text-white"}, {text: "from ", className: "text-teal-400"}, {text: "'./universe'", className: "text-blue-400"}, {text: ";", className: "text-white"} ] },
  { tokens: [ {text: "", className: ""} ] },
  { tokens: [ {text: "const ", className: "text-teal-400"}, {text: "Portfolio", className: "text-white"}, {text: " = () => {", className: "text-white"} ] },
  { tokens: [ {text: "  return (", className: "text-teal-400"} ] },
  { tokens: [ {text: "    <", className: "text-white"}, {text: "Developer", className: "text-gold-400"} ] },
  { tokens: [ {text: "      name", className: "text-teal-300"}, {text: "=", className: "text-white"}, {text: "\"Ousmane Faye\"", className: "text-blue-400"} ] },
  { tokens: [ {text: "      role", className: "text-teal-300"}, {text: "=", className: "text-white"}, {text: "\"Elève Ingénieur en Informatique\"", className: "text-blue-400"} ] },
  { tokens: [ {text: "      passion", className: "text-teal-300"}, {text: "=", className: "text-white"}, {text: "\"Building Innovative Systems\"", className: "text-blue-400"} ] },
  { tokens: [ {text: "    />", className: "text-white"} ] },
  { tokens: [ {text: "  );", className: "text-teal-400"} ] },
  { tokens: [ {text: "};", className: "text-white"} ] },
];

export function Hero() {
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);

  return (
    <section id="hero" className="min-h-screen flex items-center justify-center relative overflow-hidden py-20 lg:py-0">
      {/* Decorative floating text */}
      <div className="absolute top-16 right-32 font-mono text-xs text-teal-500/15 hidden lg:block select-none">
        &lt;System.Init /&gt;
      </div>
      <div className="absolute bottom-24 left-16 font-mono text-xs text-gold-500/15 hidden lg:block select-none">
        while(alive) &#123; code() &#125;
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 lg:px-16 grid lg:grid-cols-2 gap-16 items-center w-full">
        
        {/* Left — Text */}
        <div className="space-y-7 text-left order-1 lg:order-1">
          <div className="space-y-5">
            {/* Status badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-teal-500/25 bg-teal-500/5 text-teal-400 text-xs font-mono">
              <span className="relative flex h-2 w-2">
                <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500 shadow-[0_0_6px_rgba(0,240,255,0.8)]"></span>
              </span>
              SYSTEM.KERNEL :: v2.5.0 ONLINE
            </div>

            {/* Name */}
            <h1 className="text-5xl lg:text-6xl font-extrabold tracking-tight leading-none">
              <span className="block text-white mb-1">Hello, I'm</span>
              <span className="bg-clip-text text-transparent" style={{
                backgroundImage: 'linear-gradient(90deg, #00f0ff 0%, #0080ff 50%, #ffb703 100%)'
              }}>
                Ousmane Faye
              </span>
            </h1>

            <p className="text-lg text-gray-400 max-w-lg leading-relaxed">
              <span className="text-teal-400 font-mono font-bold">
                <Typewriter words={['<Full Stack Dev />', '<React Engineer />', '<Java Spring />', '<Problem Solver />']} />
              </span>{' '}
              Étudiant en DIC1 Informatique à l'ESP Dakar. Je conjugue rigueur technique, créativité et impact concret.
            </p>
          </div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 items-stretch h-[88px]">
            {/* Initialize OS card */}
            <div onClick={() => setIsTerminalOpen(true)} className="relative group cursor-pointer block h-full">
              <div className="h-full p-px transition-all duration-500 bg-linear-to-r from-teal-500/30 via-blue-500/20 to-yellow-500/30 group-hover:from-teal-400 group-hover:via-blue-500 group-hover:to-yellow-400"
                   style={{ clipPath: 'polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px)' }}>
                <div className="h-full relative flex items-center gap-4 px-5 bg-[#0a0a0a] group-hover:bg-[#111] transition-colors"
                  style={{
                    clipPath: 'polygon(15px 0, 100% 0, 100% calc(100% - 15px), calc(100% - 15px) 100%, 0 100%, 0 15px)'
                  }}>
                  <div className="w-10 h-10 flex items-center justify-center rounded border border-teal-500/20 bg-[#151515] group-hover:border-teal-400/60 transition-colors shrink-0">
                    <span className="text-teal-400 font-mono font-bold text-sm">&gt;_</span>
                  </div>
                  <div className="min-w-[210px]">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-[15px] font-bold text-white group-hover:text-teal-400 transition-colors">Initialize OS</span>
                      <ExternalLink className="w-3.5 h-3.5 text-gray-500 group-hover:text-teal-400 transition-colors" />
                    </div>
                    <div className="w-full bg-[#222] h-1.5 rounded-full overflow-hidden mb-1.5">
                      <div className="h-full bg-teal-400/80 w-1/2 group-hover:w-4/5 transition-all duration-700 ease-out relative">
                        <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                      </div>
                    </div>
                    <div className="flex justify-between font-mono text-[10px] text-gray-500">
                      <span>&gt; sudo boot_gui</span>
                      <span className="text-teal-500 group-hover:text-teal-400 transition-colors">Loading...</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* GitHub button */}
            <a href="https://github.com/ouzfeya7" target="_blank" rel="noopener noreferrer"
              className="relative group cursor-pointer block h-full">
              <div className="h-full p-px transition-all duration-500 bg-[#112222] group-hover:bg-teal-500/60"
                   style={{ clipPath: 'polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px)' }}>
                <div className="h-full relative flex items-center gap-3 px-6 bg-[#0a0a0a] group-hover:bg-[#111] transition-colors"
                  style={{ 
                    clipPath: 'polygon(15px 0, 100% 0, 100% calc(100% - 15px), calc(100% - 15px) 100%, 0 100%, 0 15px)'
                  }}>
                  <GitFork className="w-5 h-5 text-white group-hover:scale-110 group-hover:text-gold-400 transition-all duration-300" />
                  <div className="flex flex-col justify-center">
                    <div className="text-[10px] text-gray-400 font-mono leading-tight mb-0.5">Check out</div>
                    <div className="font-bold text-white text-[15px] leading-tight group-hover:text-teal-300 transition-colors">GitHub</div>
                  </div>
                </div>
              </div>
            </a>
          </div>

          {/* Tech badges */}
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-xs font-mono text-gray-500 mr-1">LOADED_MODULES:</span>
            {['REACT', 'TYPESCRIPT', 'JAVA', 'SPRING BOOT', 'TAILWIND', 'DOCKER'].map(tech => (
              <span key={tech} className="px-2 py-1 border border-white/5 bg-white/5 text-teal-100/70 text-[10px] font-mono rounded hover:border-teal-500/30 hover:text-teal-400 transition-colors cursor-default">
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Right — Code Editor */}
        <div className="order-2 lg:order-2">
          <div className="terminal-card overflow-hidden shadow-2xl" style={{
            boxShadow: '0 25px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,240,255,0.08)'
          }}>
            {/* Title bar */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#232323]" style={{ background: '#111' }}>
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
              </div>
              <div className="flex items-center gap-2 font-mono text-xs text-gray-500">
                <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse inline-block"></span>
                portfolio.tsx
              </div>
              <div className="w-14"></div>
            </div>

            {/* Code */}
            <div className="p-5 overflow-x-auto scrollbar-thin scrollbar-thumb-teal-500/20" style={{ background: '#0d0d0d' }}>
              <CodeTypingBlock lines={heroCodeLines} typingSpeed={100} initialDelay={800} />

              {/* Buttons */}
              <div className="mt-6 flex items-center gap-3">
                <button onClick={() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })} className="group flex items-center gap-2 px-5 py-2.5 rounded-lg border border-teal-500/20 hover:border-teal-400/40 hover:bg-teal-500/5 transition-all duration-300"
                  style={{ background: 'rgba(0, 240, 255, 0.05)' }}>
                  <Play className="w-3.5 h-3.5 text-teal-400 group-hover:scale-110 transition-transform" />
                  <span className="font-mono text-sm text-teal-400">Run Profile</span>
                </button>
                <button onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })} className="group flex items-center gap-2 px-5 py-2.5 rounded-lg border border-white/10 hover:border-gold-400/40 hover:bg-gold-500/5 transition-all duration-300">
                  <FolderOpen className="w-3.5 h-3.5 text-gray-400 group-hover:text-gold-400 transition-colors" />
                  <span className="font-mono text-sm text-gray-400 group-hover:text-gold-400 transition-colors">View Projects</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-gray-600 animate-bounce">
        <ChevronDown className="w-5 h-5" />
      </div>
      <InteractiveTerminal isOpen={isTerminalOpen} onClose={() => setIsTerminalOpen(false)} />
    </section>
  );
}
