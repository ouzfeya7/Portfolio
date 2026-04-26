import { CodeXml, Terminal, Cpu, GitBranch, FolderOpen, BookOpen, Mail } from 'lucide-react';

export function MobileNav() {
  const navItems = [
    { name: 'main.ts', icon: CodeXml, href: '#hero' },
    { name: 'about.md', icon: Terminal, href: '#about' },
    { name: 'skills.json', icon: Cpu, href: '#skills' },
    { name: 'experience.git', icon: GitBranch, href: '#experience' },
    { name: 'projects/', icon: FolderOpen, href: '#projects' },
    { name: 'blogs/', icon: BookOpen, href: '#blogs' },
    { name: 'contact.exe', icon: Mail, href: '#contact', active: true },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 border-t border-dark-300 bg-dark-100/95 backdrop-blur-xs z-50 md:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="grid grid-cols-7 items-center px-2 py-2">
        {navItems.map((item, index) => (
          <a key={index} href={item.href} className={`mx-auto inline-flex h-10 w-10 items-center justify-center rounded-lg transition-colors ${item.active ? 'text-orange-400 bg-orange-500/10' : 'text-muted-foreground'}`} aria-label={`Go to ${item.name}`}>
            <item.icon className="w-5 h-5" />
          </a>
        ))}
      </div>
    </nav>
  );
}
