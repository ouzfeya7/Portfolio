import { CodeXml, Terminal, Cpu, GitBranch, FolderOpen, BookOpen, Mail } from 'lucide-react';
import { useStore } from '../store/useStore';

const navItems = [
  { name: 'Accueil', icon: CodeXml, href: '#hero', id: 'hero', label: 'Aller à l\'accueil' },
  { name: 'Moi', icon: Terminal, href: '#about', id: 'about', label: 'Aller à À propos' },
  { name: 'Skills', icon: Cpu, href: '#skills', id: 'skills', label: 'Aller aux compétences' },
  { name: 'Parcours', icon: GitBranch, href: '#experience', id: 'experience', label: 'Aller à l\'expérience' },
  { name: 'Projets', icon: FolderOpen, href: '#projects', id: 'projects', label: 'Aller aux projets' },
  { name: 'Blogs', icon: BookOpen, href: '#blogs', id: 'blogs', label: 'Aller aux articles' },
  { name: 'Contact', icon: Mail, href: '#contact', id: 'contact', label: 'Aller au contact' },
];

export function MobileNav() {
  const activeSection = useStore((state) => state.activeSection);

  return (
    <nav
      className="fixed left-1/2 -translate-x-1/2 z-50 xl:hidden w-max max-w-[96vw]"
      style={{ bottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}
      aria-label="Navigation mobile des sections"
    >
      {/* Current section announcement for screen readers */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        Section actuelle : {navItems.find((item) => item.id === activeSection)?.name ?? 'Accueil'}
      </div>

      <div 
        className="flex items-center justify-between px-2 sm:px-4 py-2 rounded-full border border-white/10 bg-white/[0.02] backdrop-blur-[24px] shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
        role="list"
      >
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <a
              key={item.id}
              href={item.href}
              role="listitem"
              aria-label={item.label}
              aria-current={isActive ? 'location' : undefined}
              className={`flex flex-col items-center justify-center gap-1 min-w-[3.5rem] xs:min-w-[4rem] py-1 rounded-xl transition-all duration-300 active:scale-95 ${
                isActive
                  ? 'text-orange-400'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <item.icon 
                 className={`w-5 h-5 sm:w-6 sm:h-6 transition-transform duration-300 ${isActive ? 'scale-110' : ''}`} 
                 aria-hidden="true" 
              />
              <span className="text-[9px] sm:text-[10px] font-medium tracking-wide">
                {item.name}
              </span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
