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
      className="fixed bottom-0 left-0 right-0 border-t border-white/5 bg-bg-main/95 backdrop-blur-xl z-50 lg:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label="Navigation mobile des sections"
    >
      {/* Current section announcement for screen readers */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        Section actuelle : {navItems.find((item) => item.id === activeSection)?.name ?? 'Accueil'}
      </div>

      <div className="grid grid-cols-7 items-center px-2 py-2" role="list">
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <a
              key={item.id}
              href={item.href}
              role="listitem"
              aria-label={item.label}
              aria-current={isActive ? 'location' : undefined}
              className={`mx-auto inline-flex h-10 w-10 items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-orange-400 focus-visible:rounded-lg ${
                isActive
                  ? 'text-orange-400 bg-orange-500/10'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <item.icon className="w-5 h-5" aria-hidden="true" />
            </a>
          );
        })}
      </div>
    </nav>
  );
}
