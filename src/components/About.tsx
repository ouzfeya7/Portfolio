import { Terminal, Cpu, CodeXml, Coffee } from 'lucide-react';

export function About() {
  return (
    <section id="about" className="min-h-screen flex items-center py-20 px-6 lg:px-16 relative">
      <div className="max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-4 mb-12">
          <span className="text-orange-500 font-mono font-bold text-xl">{'>'}_</span>
          <h2 className="font-mono text-2xl lg:text-3xl font-bold">
            # About.system
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          
          {/* Left — Profile card */}
          <div className="relative">
            <div className="relative terminal-card p-8 overflow-hidden">
              {/* Orange border glow */}
              <div className="absolute inset-0 rounded-[10px] border border-orange-500/20 pointer-events-none"></div>
              <div className="absolute inset-0 rounded-[10px]" style={{
                background: 'linear-gradient(135deg, rgba(249,115,22,0.05) 0%, transparent 60%)'
              }}></div>

              {/* Avatar */}
              <div className="relative w-40 h-40 mx-auto mb-8">
                <div className="absolute inset-0 rounded-full border border-orange-500/30 animate-spin-slow-reverse" style={{ borderTopColor: 'transparent', borderBottomColor: 'transparent' }}></div>
                <div className="absolute inset-2 rounded-full border border-blue-500/20 animate-spin-slow" style={{ borderLeftColor: 'transparent', borderRightColor: 'transparent' }}></div>
                <div className="absolute inset-4 rounded-full overflow-hidden">
                  <img
                    alt="Abdul Momin"
                    src="https://abdulmomin.dev/images/avatar.jpg"
                    className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-500"
                  />
                </div>
                <div className="absolute bottom-4 right-4 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-[#141414]"></div>
              </div>

              {/* Info table */}
              <div className="font-mono text-sm space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-gray-500 text-xs tracking-wider">OPERATOR</span>
                  <span className="text-orange-400 font-bold tracking-widest text-xs">ABDUL MOMIN</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-gray-500 text-xs tracking-wider">ROLE</span>
                  <span className="text-blue-400 text-xs">FULL_STACK_SOFTWARE_ENGINEER</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-gray-500 text-xs tracking-wider">LOCATION</span>
                  <span className="text-white text-xs">Gujranwala, Pakistan</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-500 text-xs tracking-wider">STATUS</span>
                  <span className="bg-green-500/10 text-green-400 px-3 py-0.5 rounded text-xs border border-green-500/30 font-bold tracking-wider">OPEN</span>
                </div>
              </div>

              {/* Scanline animation */}
              <div className="absolute top-0 left-0 w-full h-0.5 bg-orange-400/20 animate-scanline pointer-events-none blur-sm"></div>
            </div>
          </div>

          {/* Right — Terminal log + Stats */}
          <div className="space-y-6">
            {/* Terminal log */}
            <div className="terminal-card overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[#232323] flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5 text-gray-500" />
                <span className="text-gray-500 text-xs font-mono">user_profile.log</span>
              </div>
              <div className="p-5 font-mono text-sm text-gray-300 leading-relaxed space-y-4">
                <p>
                  <span className="text-blue-400">→</span> <span className="text-purple-400">whoami</span>
                </p>
                <p className="pl-4 border-l-2 border-white/5 text-gray-400 leading-loose">
                  Software Engineer specializing in end-to-end web applications and POS systems from React/Next.js frontends to NestJS, Spring Boot backends, and AWS infrastructure. Currently engineering scalable, production-grade solutions at EboSoft while taking on freelance projects that demand clean architecture and real delivery.
                </p>
                <p>
                  <span className="text-blue-400">→</span> <span className="text-purple-400">cat</span>{' '}
                  <span className="text-white">mission.txt</span>
                </p>
                <p className="pl-4 border-l-2 border-white/5 text-gray-400 leading-loose">
                  Translating complex business requirements into robust technical solutions. Currently focused on{' '}
                  <strong className="text-white">Microservices</strong>,{' '}
                  <strong className="text-white">Real-time Systems</strong>, and{' '}
                  <strong className="text-white">AI Integration</strong>.
                </p>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { icon: Cpu, label: 'EXPERIENCE', value: '4+', unit: 'YRS', color: 'text-orange-400' },
                { icon: CodeXml, label: 'PROJECTS', value: '60+', unit: 'DEP', color: 'text-blue-400' },
                { icon: Coffee, label: 'CAFFEINE', value: '∞', unit: 'ml', color: 'text-orange-400' },
              ].map((stat) => (
                <div key={stat.label} className="terminal-card p-4 card-hover">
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
