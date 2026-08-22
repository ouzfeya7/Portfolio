import { Terminal, Cpu, CodeXml, Download, MapPin, Calendar, Sparkles } from "lucide-react";
import profileImg from "../assets/lafayette.jpg";
import { useRef, useState, useCallback } from "react";

// ── Premium Profile Card ──────────────────────────────────────────────────
function ProfileCard() {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setTilt({ x: ((y / rect.height) - 0.5) * -10, y: ((x / rect.width) - 0.5) * 10 });
    setGlare({ x: (x / rect.width) * 100, y: (y / rect.height) * 100, opacity: 1 });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setHovered(false);
    setTilt({ x: 0, y: 0 });
    setGlare(prev => ({ ...prev, opacity: 0 }));
  }, []);

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
      className="relative select-none"
      style={{ perspective: "1200px" }}
    >
      {/* Ambient glow border */}
      <div
        className="absolute -inset-px rounded-2xl pointer-events-none transition-all duration-700"
        style={{
          background: hovered
            ? "linear-gradient(135deg, rgba(0,240,255,0.35) 0%, rgba(249,115,22,0.25) 50%, rgba(0,240,255,0.15) 100%)"
            : "linear-gradient(135deg, rgba(0,240,255,0.08) 0%, rgba(249,115,22,0.04) 100%)",
          filter: "blur(1px)",
        }}
        aria-hidden="true"
      />

      {/* Tilt card */}
      <div
        style={{
          transform: `perspective(1200px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(${hovered ? 1.02 : 1})`,
          transition: hovered ? "transform 0.12s ease-out" : "transform 0.6s cubic-bezier(0.23,1,0.32,1)",
          transformStyle: "preserve-3d",
          boxShadow: hovered ? "0 40px 80px rgba(0,0,0,0.7), 0 0 50px rgba(0,240,255,0.12)" : "0 24px 60px rgba(0,0,0,0.5)",
        }}
        className="relative rounded-2xl overflow-hidden bg-[#050505]"
      >
        {/* Full photo — natural aspect ratio */}
        <div className="relative w-full" style={{ aspectRatio: "3/4" }}>
          <img
            src={profileImg}
            alt="Ousmane Faye — Ingénieur Full Stack, ESP Dakar"
            className="w-full h-full object-cover"
            style={{
              objectPosition: "center 10%",
              filter: hovered ? "brightness(1.08) saturate(1.1)" : "brightness(0.92)",
              transition: "filter 0.5s ease",
            }}
            loading="eager"
            onError={(e) => {
              e.currentTarget.src = "https://ui-avatars.com/api/?name=Ousmane+Faye&background=00f0ff&color=0a0a0a&size=600&bold=true";
            }}
          />

          {/* Bottom gradient for identity panel readability */}
          <div
            className="absolute inset-x-0 bottom-0 pointer-events-none"
            style={{ height: "50%", background: "linear-gradient(to top, rgba(4,4,4,0.97) 0%, rgba(4,4,4,0.6) 50%, transparent 100%)" }}
            aria-hidden="true"
          />

          {/* Cursor glare */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              opacity: glare.opacity * 0.3,
              background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(0,240,255,0.45) 0%, rgba(255,200,100,0.1) 30%, transparent 60%)`,
              mixBlendMode: "screen",
              transition: "opacity 0.25s ease",
            }}
            aria-hidden="true"
          />

          {/* Scan line on hover */}
          <div
            className="absolute left-0 right-0 h-px pointer-events-none z-20"
            style={{
              background: "linear-gradient(90deg, transparent 0%, rgba(0,240,255,0.95) 25%, rgba(249,115,22,0.8) 75%, transparent 100%)",
              boxShadow: "0 0 12px rgba(0,240,255,0.7)",
              top: hovered ? "100%" : "-2px",
              transition: hovered ? "top 1.8s cubic-bezier(0.4,0,0.2,1)" : "top 0s",
            }}
            aria-hidden="true"
          />

          {/* ── Identity panel — always visible ── */}
          <div className="absolute inset-x-0 bottom-0 p-6 z-10 flex flex-col justify-end">
            {/* Status row */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 backdrop-blur-md">
                <span
                  className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse"
                  style={{ boxShadow: "0 0 10px rgba(0,240,255,0.9)" }}
                />
                <span className="text-[9px] font-mono text-teal-300 tracking-[0.2em] uppercase font-bold">
                  En ligne · Disponible
                </span>
              </div>
              <Sparkles className="w-4 h-4 text-yellow-400/80 animate-pulse" />
            </div>

            {/* Name */}
            <h3 className="text-white font-extrabold text-3xl leading-tight tracking-tight mb-1 mt-2" style={{ textShadow: "0 4px 24px rgba(0,0,0,0.9)" }}>
              Ousmane Faye
            </h3>
            <p className="flex items-center gap-2 text-teal-300 font-mono text-[11px] tracking-widest mb-5 opacity-90">
              <span className="text-teal-400/40">&lt;</span>
              Full Stack · ESP Dakar
              <span className="text-teal-400/40">/&gt;</span>
            </p>

            {/* Info chips 2×2 — always visible */}
            <div className="grid grid-cols-2 gap-2">
              {[
                { Icon: MapPin, label: "Dakar, Sénégal" },
                { Icon: Calendar, label: "DIC1 · 2025–2028" },
                { Icon: Terminal, label: "Prés. Adj. IT CEE" },
                { Icon: Cpu, label: "React · Spring Boot" },
              ].map(({ Icon, label }) => (
                <div
                  key={label}
                  className="group flex items-center gap-2 rounded-xl px-3 py-2.5 transition-all duration-300 hover:bg-teal-500/15 hover:border-teal-400/40 cursor-default"
                  style={{
                    background: "rgba(5, 5, 5, 0.4)",
                    backdropFilter: "blur(12px)",
                    border: "1px solid rgba(0,240,255,0.12)",
                    boxShadow: "inset 0 0 20px rgba(0,240,255,0.02)"
                  }}
                >
                  <Icon className="w-3.5 h-3.5 text-teal-400 shrink-0 group-hover:scale-110 transition-transform duration-300" />
                  <span className="text-[10px] font-mono text-gray-100 truncate group-hover:text-white transition-colors duration-300">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Corner brackets */}
        {[
          "top-2 left-2 border-t-2 border-l-2",
          "top-2 right-2 border-t-2 border-r-2",
          "bottom-2 left-2 border-b-2 border-l-2",
          "bottom-2 right-2 border-b-2 border-r-2",
        ].map((cls, i) => (
          <div
            key={i}
            className={`absolute w-5 h-5 rounded-sm ${cls} pointer-events-none transition-all duration-500`}
            style={{ borderColor: hovered ? "rgba(0,240,255,0.75)" : "rgba(0,240,255,0.25)" }}
            aria-hidden="true"
          />
        ))}
      </div>
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────
export function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="min-h-screen flex items-center py-16 sm:py-20 px-4 sm:px-6 lg:px-16 relative z-10"
    >
      <div className="max-w-6xl mx-auto w-full">
        {/* Header */}
        <div className="flex items-center gap-4 mb-12">
          <span className="text-teal-400 font-mono font-bold text-xl" aria-hidden="true">&gt;_</span>
          <h2 id="about-heading" className="font-mono text-2xl lg:text-3xl font-bold">
            # À propos
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-stretch">

          {/* ── Left — Profile Card ── */}
          <div className="flex flex-col h-full">
            <ProfileCard />
          </div>

          {/* ── Right — Terminal + Actions + Stats ── */}
          <div className="flex flex-col h-full gap-6">
            
            {/* Terminal Card */}
            <div className="terminal-card overflow-hidden backdrop-blur-xl bg-[#0a0a0a]/60 border-teal-500/10 hover:border-teal-500/30 transition-colors duration-500 flex-1">
              <div className="px-4 py-2.5 border-b border-teal-500/10 bg-[#111] flex items-center gap-2" aria-hidden="true">
                <Terminal className="w-3.5 h-3.5 text-teal-500" />
                <span className="text-teal-500/70 text-xs font-mono">user_profile.log</span>
              </div>
              <div className="p-5 font-mono text-sm text-gray-300 leading-relaxed space-y-4">
                <p>
                  <span className="text-teal-400" aria-hidden="true">➜</span>{" "}
                  <span className="text-yellow-400">whoami</span>
                </p>
                <p className="pl-4 border-l-2 border-teal-500/20 text-gray-400 leading-loose">
                  Élève-Ingénieur en Génie Logiciel à l&apos;{" "}
                  <strong className="text-white">École Supérieure Polytechnique de Dakar</strong> et Président Adjoint de la Commission IT du{" "}
                  <strong className="text-orange-400">CEE</strong>. Je conjugue une rigueur académique dans les paradigmes de la programmation et
                  l&apos;architecture logicielle avec une fascination inextinguible pour la modélisation de systèmes complexes.
                </p>
                <p>
                  <span className="text-teal-400" aria-hidden="true">➜</span>{" "}
                  <span className="text-yellow-400">cat</span>{" "}
                  <span className="text-white">mission.txt</span>
                </p>
                <p className="pl-4 border-l-2 border-teal-500/20 text-gray-400 leading-loose">
                  Mû par une quête d&apos;impact pragmatique, je conçois des solutions logicielles scalables. Mon spectre s&apos;articule autour de{" "}
                  <strong className="text-teal-300">Full Stack (React / Spring Boot)</strong>, d&apos;
                  <strong className="text-teal-300">API RESTful</strong>, et de l&apos;automatisation via{" "}
                  <strong className="text-yellow-400">CI/CD &amp; Docker</strong>. Ouvert aux opportunités de stage internationales.
                </p>
              </div>
            </div>

            {/* Actions: Status + Download CV */}
            <div className="flex flex-col sm:flex-row gap-4 items-center pt-2">
              {/* Status pill */}
              <div className="w-full sm:w-auto">
                <div
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-[11px] font-mono tracking-[0.2em] font-bold"
                  style={{
                    background: "rgba(0,240,255,0.06)",
                    border: "1px solid rgba(0,240,255,0.2)",
                    color: "#00f0ff",
                  }}
                >
                  <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" style={{ boxShadow: "0 0 10px rgba(0,240,255,0.8)" }} />
                  DISPONIBLE · STAGE 2026
                </div>
              </div>
              
              {/* Download CV button */}
              <a
                href="/cv-ousmane-faye.pdf"
                download="CV-Ousmane-Faye-2026.pdf"
                aria-label="Télécharger le CV d'Ousmane Faye au format PDF"
                className="w-full sm:flex-1 flex items-center justify-center gap-3 px-5 py-3 rounded-lg border border-teal-500/30 bg-teal-500/10 hover:bg-teal-500/20 hover:border-teal-400/60 text-teal-300 hover:text-white font-mono text-sm font-bold transition-all duration-300 group hover:shadow-[0_0_20px_rgba(0,240,255,0.15)]"
              >
                <Download className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" aria-hidden="true" />
                Télécharger le CV (PDF)
              </a>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              {[
                { icon: Cpu, label: "Formation", value: "DIC1", unit: "ESP", color: "text-teal-400", bg: "bg-teal-500/5", border: "border-teal-500/20" },
                { icon: CodeXml, label: "Projets", value: "6+", unit: "déployés", color: "text-yellow-400", bg: "bg-yellow-500/5", border: "border-yellow-500/20" },
                { icon: Terminal, label: "Mention", value: "TB", unit: "Équiv.", color: "text-teal-300", bg: "bg-teal-300/5", border: "border-teal-300/20" },
              ].map((stat) => (
                <div key={stat.label} className={`terminal-card p-4 card-hover backdrop-blur-xl ${stat.bg} ${stat.border}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <stat.icon className={`w-3.5 h-3.5 ${stat.color}`} aria-hidden="true" />
                    <span className="text-[9px] text-gray-500 font-mono tracking-widest uppercase">{stat.label}</span>
                  </div>
                  <div className="font-mono font-bold text-xl text-white">
                    {stat.value} <span className="text-xs text-gray-600 font-normal">{stat.unit}</span>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
