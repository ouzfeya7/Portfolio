import { Cpu, Globe as GlobeIcon } from 'lucide-react';
import { Globe } from './Globe';

export function Skills() {
  return (
    <section id="skills" className="min-h-screen py-20 px-6 lg:px-12">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-12 animate-on-scroll">
          <Cpu className="w-6 h-6 text-orange-400" />
          <h2 className="font-mono text-2xl lg:text-3xl font-bold">
            <span className="text-muted-foreground">#</span> Skills.json
          </h2>
        </div>
        
        <div className="h-[600px] w-full flex items-center justify-center relative">
          <div className="absolute inset-0">
            <Globe />
          </div>
          
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 pointer-events-none text-center">
            <div className="flex items-center gap-2 text-muted-foreground bg-dark-100 px-4 py-2 rounded-full border border-white/5 shadow-lg">
              <GlobeIcon className="w-4 h-4 animate-spin-slow" />
              <span className="font-mono text-xs">Drag to explore skills universe</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
