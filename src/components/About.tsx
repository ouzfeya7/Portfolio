import { Terminal, Cpu, CodeXml, Download, MapPin, Calendar } from 'lucide-react';
import profileImg from '../assets/ma-photo.jpeg';

export function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="min-h-screen flex items-center py-16 sm:py-20 px-4 sm:px-6 lg:px-16 relative z-10"
    >
      <div className="max-w-6xl mx-auto w-full">
        {/* Section header */}
        <div className="flex items-center gap-4 mb-12">
          <span className="text-teal-400 font-mono font-bold text-xl" aria-hidden="true">
            &gt;_
          </span>
          <h2
            id="about-heading"
            className="font-mono text-2xl lg:text-3xl font-bold"
          >
            # À propos
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">

          {/* ── Left — Profile card ── */}
          <div className="relative group">
            <div
              className="relative terminal-card p-8 overflow-hidden backdrop-blur-xl bg-[#0a0a0a]/60 transition-colors duration-500 group-hover:bg-[#0a0a0a]/80"
              style={{ boxShadow: '0 0 30px rgba(0, 240, 255, 0.05)' }}
            >
              {/* Teal border glow */}
              <div
                className="absolute inset-0 rounded-[10px] border border-teal-500/20 pointer-events-none group-hover:border-teal-500/40 transition-colors duration-500"
                aria-hidden="true"
              />
              <div
                className="absolute inset-0 rounded-[10px]"
                style={{ background: 'linear-gradient(135deg, rgba(0,240,255,0.05) 0%, transparent 60%)' }}
                aria-hidden="true"
              />

              {/* Avatar */}
              <div className="relative w-32 h-32 sm:w-40 sm:h-40 mx-auto mb-8" aria-hidden="true">
                <div
                  className="absolute inset-0 rounded-full border border-teal-500/30 animate-spin-slow-reverse group-hover:border-teal-400/60 transition-colors duration-500"
                  style={{ borderTopColor: 'transparent', borderBottomColor: 'transparent' }}
                />
                <div
                  className="absolute inset-2 rounded-full border border-yellow-400/30 animate-spin-slow group-hover:border-yellow-300/60 transition-colors duration-500"
                  style={{ borderLeftColor: 'transparent', borderRightColor: 'transparent' }}
                />
                <div className="absolute inset-4 rounded-full overflow-hidden">
                  <img
                    alt="Ousmane Faye — Ingénieur Logiciel"
                    src={profileImg}
                    width={128}
                    height={128}
                    loading="eager"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.src =
                        'https://ui-avatars.com/api/?name=Ousmane+Faye&background=00f0ff&color=0a0a0a&size=256&bold=true';
                    }}
                    className="w-full h-full object-cover transition-all duration-700"
                  />
                </div>
                {/* Online indicator */}
                <div
                  className="absolute bottom-4 right-4 w-3.5 h-3.5 bg-teal-400 rounded-full border-2 border-[#141414] animate-pulse"
                  style={{ boxShadow: '0 0 10px rgba(0,240,255,0.8)' }}
                />
              </div>

              {/* Info table */}
              <dl className="font-mono text-sm space-y-3 relative z-10">
                <div className="flex justify-between items-center py-2 border-b border-teal-500/10">
                  <dt className="text-gray-500 text-xs tracking-wider uppercase">Nom</dt>
                  <dd className="text-teal-400 font-bold tracking-widest text-xs group-hover:text-teal-300 transition-colors">
                    OUSMANE FAYE
                  </dd>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-teal-500/10">
                  <dt className="text-gray-500 text-xs tracking-wider uppercase">Rôle</dt>
                  <dd className="text-yellow-400 text-xs">INGÉNIEUR_FULL_STACK</dd>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-teal-500/10">
                  <dt className="text-gray-500 text-xs tracking-wider uppercase flex items-center gap-1">
                    <MapPin className="w-3 h-3" aria-hidden="true" /> Localisation
                  </dt>
                  <dd className="text-white text-xs">Dakar, Sénégal</dd>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-teal-500/10">
                  <dt className="text-gray-500 text-xs tracking-wider uppercase flex items-center gap-1">
                    <Calendar className="w-3 h-3" aria-hidden="true" /> Formation
                  </dt>
                  <dd className="text-white text-xs">ESP Dakar · DIC1</dd>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-teal-500/10">
                  <dt className="text-gray-500 text-xs tracking-wider uppercase flex items-center gap-1">
                    <Terminal className="w-3 h-3" aria-hidden="true" /> Engagement
                  </dt>
                  <dd className="text-xs font-bold text-orange-400">Président Adjoint IT (CEE)</dd>
                </div>

                <div className="flex justify-between items-center py-2">
                  <dt className="text-gray-500 text-xs tracking-wider uppercase">Statut</dt>
                  <dd>
                    <span className="bg-teal-500/10 text-teal-400 px-3 py-0.5 rounded text-xs border border-teal-500/30 font-bold tracking-wider">
                      DISPONIBLE · 2026
                    </span>
                  </dd>
                </div>
              </dl>

              {/* Scanline animation — decorative */}
              <div
                className="absolute top-0 left-0 w-full h-0.5 bg-teal-400/20 animate-scanline pointer-events-none blur-sm"
                aria-hidden="true"
              />
            </div>

            {/* Download CV button */}
            <a
              href="/cv-ousmane-faye.pdf"
              download="CV-Ousmane-Faye-2026.pdf"
              aria-label="Télécharger le CV d'Ousmane Faye au format PDF"
              className="mt-4 w-full flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-teal-500/30 bg-teal-500/5 hover:bg-teal-500/15 hover:border-teal-400/60 text-teal-400 font-mono text-sm font-bold transition-all duration-300 group"
            >
              <Download
                className="w-4 h-4 group-hover:translate-y-0.5 transition-transform"
                aria-hidden="true"
              />
              Télécharger le CV (PDF)
            </a>
          </div>

          {/* ── Right — About text + Stats ── */}
          <div className="space-y-6">

            {/* Terminal log */}
            <div className="terminal-card overflow-hidden backdrop-blur-xl bg-[#0a0a0a]/60 border-teal-500/10 hover:border-teal-500/30 transition-colors duration-500">
              <div
                className="px-4 py-2.5 border-b border-teal-500/10 bg-[#111] flex items-center gap-2"
                aria-hidden="true"
              >
                <Terminal className="w-3.5 h-3.5 text-teal-500" />
                <span className="text-teal-500/70 text-xs font-mono">user_profile.log</span>
              </div>
              <div className="p-5 font-mono text-sm text-gray-300 leading-relaxed space-y-4">
                <p>
                  <span className="text-teal-400" aria-hidden="true">➜</span>{' '}
                  <span className="text-yellow-400">whoami</span>
                </p>
                <p className="pl-4 border-l-2 border-teal-500/20 text-gray-400 leading-loose">
                  Élève-Ingénieur en Génie Logiciel à l'{' '}
                  <strong className="text-white">École Supérieure Polytechnique de Dakar</strong> et Président Adjoint de la Commission IT du <strong className="text-orange-400">CEE</strong>.
                  Je conjugue une rigueur académique dans les paradigmes de la programmation et l'architecture logicielle avec une
                  fascination inextinguible pour la modélisation de systèmes complexes et l'avant-garde technologique.
                </p>
                <p>
                  <span className="text-teal-400" aria-hidden="true">➜</span>{' '}
                  <span className="text-yellow-400">cat</span>{' '}
                  <span className="text-white">mission.txt</span>
                </p>
                <p className="pl-4 border-l-2 border-teal-500/20 text-gray-400 leading-loose">
                  Mû par une quête d'impact pragmatique et une profonde résilience intellectuelle, je conçois et orchestre des solutions logicielles scalables pour pallier les défis de l'ingénierie moderne.
                  Mon spectre de compétences s'articule autour de l'écosystème{' '}
                  <strong className="text-teal-300">Full Stack (React / Spring Boot)</strong>, du design d'{' '}
                  <strong className="text-teal-300">Architectures API RESTful</strong>, et de l'automatisation via{' '}
                  <strong className="text-yellow-400">CI/CD & Docker</strong>. Je demeure réceptif aux opportunités
                  de stage et aux synergies à l'échelle internationale.
                </p>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  icon: Cpu,
                  label: 'Formation',
                  value: 'DIC1',
                  unit: 'ESP',
                  color: 'text-teal-400',
                  bg: 'bg-teal-500/5',
                  border: 'border-teal-500/20',
                },
                {
                  icon: CodeXml,
                  label: 'Projets',
                  value: '6+',
                  unit: 'déployés',
                  color: 'text-yellow-400',
                  bg: 'bg-yellow-500/5',
                  border: 'border-yellow-500/20',
                },
                {
                  icon: Terminal,
                  label: 'Mention',
                  value: 'TB',
                  unit: 'Équiv.',
                  color: 'text-teal-300',
                  bg: 'bg-teal-300/5',
                  border: 'border-teal-300/20',
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className={`terminal-card p-4 card-hover backdrop-blur-xl ${stat.bg} ${stat.border}`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <stat.icon className={`w-3.5 h-3.5 ${stat.color}`} aria-hidden="true" />
                    <span className="text-[9px] text-gray-500 font-mono tracking-widest uppercase">
                      {stat.label}
                    </span>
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
