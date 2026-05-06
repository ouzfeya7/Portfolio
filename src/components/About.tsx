import { Terminal, Cpu, CodeXml, Coffee } from 'lucide-react';
import profileImg from '../assets/ma-photo.jpeg';

export function About() {
  return (
    <section id="about" className="min-h-screen flex items-center py-20 px-6 lg:px-16 relative z-10">
      <div className="max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-4 mb-12">
          <span className="text-teal-400 font-mono font-bold text-xl">{'>'}_</span>
          <h2 className="font-mono text-2xl lg:text-3xl font-bold">
            # About.system
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">

          {/* Left — Profile card */}
          <div className="relative group">
            <div className="relative terminal-card p-8 overflow-hidden backdrop-blur-xl bg-[#0a0a0a]/60 transition-colors duration-500 group-hover:bg-[#0a0a0a]/80" style={{ boxShadow: '0 0 30px rgba(0, 240, 255, 0.05)' }}>
              {/* Teal border glow */}
              <div className="absolute inset-0 rounded-[10px] border border-teal-500/20 pointer-events-none group-hover:border-teal-500/40 transition-colors duration-500"></div>
              <div className="absolute inset-0 rounded-[10px]" style={{
                background: 'linear-gradient(135deg, rgba(0,240,255,0.05) 0%, transparent 60%)'
              }}></div>

              {/* Avatar */}
              <div className="relative w-40 h-40 mx-auto mb-8">
                <div className="absolute inset-0 rounded-full border border-teal-500/30 animate-spin-slow-reverse group-hover:border-teal-400/60 transition-colors duration-500" style={{ borderTopColor: 'transparent', borderBottomColor: 'transparent' }}></div>
                <div className="absolute inset-2 rounded-full border border-gold-400/30 animate-spin-slow group-hover:border-gold-300/60 transition-colors duration-500" style={{ borderLeftColor: 'transparent', borderRightColor: 'transparent' }}></div>
                <div className="absolute inset-4 rounded-full overflow-hidden">
                  <img
                    alt="Ousmane Faye"
                    src={profileImg}
                    onError={(e) => { e.currentTarget.src = 'https://ui-avatars.com/api/?name=Ousmane+Faye&background=00f0ff&color=0a0a0a&size=256&bold=true'; }}
                    className="w-full h-full object-cover transition-all duration-700"
                  />
                </div>
                <div className="absolute bottom-4 right-4 w-3.5 h-3.5 bg-teal-400 rounded-full border-2 border-[#141414] animate-pulse" style={{ boxShadow: '0 0 10px rgba(0,240,255,0.8)' }}></div>
              </div>

              {/* Info table */}
              <div className="font-mono text-sm space-y-3 relative z-10">
                <div className="flex justify-between items-center py-2 border-b border-teal-500/10">
                  <span className="text-gray-500 text-xs tracking-wider">OPERATOR</span>
                  <span className="text-teal-400 font-bold tracking-widest text-xs group-hover:text-teal-300 transition-colors">OUSMANE FAYE</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-teal-500/10">
                  <span className="text-gray-500 text-xs tracking-wider">ROLE</span>
                  <span className="text-gold-400 text-xs">ELÈVE_INGÉNIEUR_INFORMATIQUE</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-teal-500/10">
                  <span className="text-gray-500 text-xs tracking-wider">LOCATION</span>
                  <span className="text-white text-xs">Dakar, Rufisque Nord</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-500 text-xs tracking-wider">STATUS</span>
                  <span className="bg-teal-500/10 text-teal-400 px-3 py-0.5 rounded text-xs border border-teal-500/30 font-bold tracking-wider">ONLINE</span>
                </div>
              </div>

              {/* Scanline animation */}
              <div className="absolute top-0 left-0 w-full h-0.5 bg-teal-400/20 animate-scanline pointer-events-none blur-sm"></div>
            </div>
          </div>

          {/* Right — Terminal log + Stats */}
          <div className="space-y-6">
            {/* Terminal log */}
            <div className="terminal-card overflow-hidden backdrop-blur-xl bg-[#0a0a0a]/60 border-teal-500/10 hover:border-teal-500/30 transition-colors duration-500">
              <div className="px-4 py-2.5 border-b border-teal-500/10 bg-[#111] flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5 text-teal-500" />
                <span className="text-teal-500/70 text-xs font-mono">user_profile.log</span>
              </div>
              <div className="p-5 font-mono text-sm text-gray-300 leading-relaxed space-y-4">
                <p>
                  <span className="text-teal-400">➜</span> <span className="text-gold-400">whoami</span>
                </p>
                <p className="pl-4 border-l-2 border-teal-500/20 text-gray-400 leading-loose">
                  Étudiant en DIC1 Informatique à l'École Supérieure Polytechnique de Dakar. Je combine une solide maîtrise de la programmation et de la conception logicielle à une curiosité pour les systèmes complexes et les technologies innovantes.
                </p>
                <p>
                  <span className="text-teal-400">➜</span> <span className="text-gold-400">cat</span>{' '}
                  <span className="text-white">mission.txt</span>
                </p>
                <p className="pl-4 border-l-2 border-teal-500/20 text-gray-400 leading-loose">
                  Motivé et adaptable, je cherche à mettre mes compétences au service de projets interdisciplinaires et durables, tout en développant un profil international. Focus actuel :{' '}
                  <strong className="text-teal-300">Full Stack (React / Spring Boot)</strong>,{' '}
                  <strong className="text-teal-300">Architecture API REST</strong> et{' '}
                  <strong className="text-gold-400">CI/CD &amp; Docker</strong>.
                </p>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { icon: Cpu, label: 'FORMATION', value: 'DIC1', unit: 'ESP', color: 'text-teal-400', bg: 'bg-teal-500/5', border: 'border-teal-500/20' },
                { icon: CodeXml, label: 'PROJECTS', value: '5+', unit: 'DEP', color: 'text-gold-400', bg: 'bg-gold-500/5', border: 'border-gold-500/20' },
                { icon: Coffee, label: 'CAFFEINE', value: '∞', unit: 'ml', color: 'text-teal-300', bg: 'bg-teal-300/5', border: 'border-teal-300/20' },
              ].map((stat) => (
                <div key={stat.label} className={`terminal-card p-4 card-hover backdrop-blur-xl ${stat.bg} ${stat.border}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <stat.icon className={`w-3.5 h-3.5 ${stat.color}`} />
                    <span className="text-[9px] text-gray-500 font-mono tracking-widest">{stat.label}</span>
                  </div>
                  <div className="font-mono font-bold text-xl text-white">
                    {stat.value}{' '}
                    <span className="text-xs text-gray-600 font-normal">{stat.unit}</span>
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
