import { CodeXml, Terminal, Cpu, GitBranch, FolderOpen, BookOpen, Mail } from 'lucide-react';
import { useStore } from '../store/useStore';

const navItems = [
  { name: 'Accueil', icon: CodeXml, href: '#hero', id: 'hero', label: 'Aller à l\'accueil' },
  { name: 'À propos', icon: Terminal, href: '#about', id: 'about', label: 'Aller à À propos' },
  { name: 'Compétences', icon: Cpu, href: '#skills', id: 'skills', label: 'Aller aux compétences' },
  { name: 'Expérience', icon: GitBranch, href: '#experience', id: 'experience', label: 'Aller à l\'expérience' },
  { name: 'Projets', icon: FolderOpen, href: '#projects', id: 'projects', label: 'Aller aux projets' },
  { name: 'Articles', icon: BookOpen, href: '#blogs', id: 'blogs', label: 'Aller aux articles' },
  { name: 'Contact', icon: Mail, href: '#contact', id: 'contact', label: 'Aller au contact' },
];

export function MobileNav() {
  const activeSection = useStore((state) => state.activeSection);

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 border-t border-white/10 bg-transparent backdrop-blur-[20px] z-50 xl:hidden shadow-[0_-8px_32px_rgba(0,0,0,0.2)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label="Navigation mobile des sections"
    >
      {/* Current section announcement for screen readers */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        Section actuelle : {navItems.find((item) => item.id === activeSection)?.name ?? 'Accueil'}
      </div>

      <div className="flex justify-between items-center px-2 py-2 max-w-md mx-auto" role="list">
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <a
              key={item.id}
              href={item.href}
              role="listitem"
              aria-label={item.label}
              aria-current={isActive ? 'location' : undefined}
              className={`flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-xl transition-all duration-300 focus-visible:outline-2 focus-visible:outline-orange-400 focus-visible:rounded-xl active:scale-95 ${
                isActive
                  ? 'text-orange-400 bg-orange-500/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <item.icon className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
            </a>
          );
        })}
      </div>
    </nav>
  );
}
