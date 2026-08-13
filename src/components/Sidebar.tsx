import { CodeXml, Terminal, Cpu, GitBranch, FolderOpen, BookOpen, Mail, GitFork, Link2 } from 'lucide-react';

export function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 h-full w-16 lg:w-64 bg-dark-100 border-r border-dark-300 z-50 hidden md:flex flex-col">
      <div className="p-4 border-b border-dark-300">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-linear-to-br from-orange-500 to-blue-600 flex items-center justify-center">
            <CodeXml className="w-5 h-5 text-white" />
          </div>
          <span className="font-mono font-bold text-lg hidden lg:block">
            <span className="text-orange-400">&lt;</span> Dev<span className="text-orange-400">/&gt;</span>
          </span>
        </div>
      </div>
      
      <nav className="flex-1 py-4">
        <a href="#hero" className="w-full flex items-center gap-3 px-4 py-3 transition-all duration-300 group text-muted-foreground hover:text-foreground hover:bg-dark-50">
          <CodeXml className="w-5 h-5 group-hover:text-orange-400 transition-colors" />
          <span className="font-mono text-sm hidden lg:block">main.ts</span>
        </a>
        <a href="#about" className="w-full flex items-center gap-3 px-4 py-3 transition-all duration-300 group text-muted-foreground hover:text-foreground hover:bg-dark-50">
          <Terminal className="w-5 h-5 group-hover:text-orange-400 transition-colors" />
          <span className="font-mono text-sm hidden lg:block">about.md</span>
        </a>
        <a href="#skills" className="w-full flex items-center gap-3 px-4 py-3 transition-all duration-300 group text-muted-foreground hover:text-foreground hover:bg-dark-50">
          <Cpu className="w-5 h-5 group-hover:text-orange-400 transition-colors" />
          <span className="font-mono text-sm hidden lg:block">skills.json</span>
        </a>
        <a href="#experience" className="w-full flex items-center gap-3 px-4 py-3 transition-all duration-300 group text-muted-foreground hover:text-foreground hover:bg-dark-50">
          <GitBranch className="w-5 h-5 group-hover:text-orange-400 transition-colors" />
          <span className="font-mono text-sm hidden lg:block">experience.git</span>
        </a>
        <a href="#projects" className="w-full flex items-center gap-3 px-4 py-3 transition-all duration-300 group text-muted-foreground hover:text-foreground hover:bg-dark-50">
          <FolderOpen className="w-5 h-5 group-hover:text-orange-400 transition-colors" />
          <span className="font-mono text-sm hidden lg:block">projects/</span>
        </a>
        <a href="#blogs" className="w-full flex items-center gap-3 px-4 py-3 transition-all duration-300 group text-muted-foreground hover:text-foreground hover:bg-dark-50">
          <BookOpen className="w-5 h-5 group-hover:text-orange-400 transition-colors" />
          <span className="font-mono text-sm hidden lg:block">blogs/</span>
        </a>
        <a href="#contact" className="w-full flex items-center gap-3 px-4 py-3 transition-all duration-300 group bg-orange-500/10 border-r-2 border-orange-400 text-orange-400">
          <Mail className="w-5 h-5 text-orange-400 transition-colors" />
          <span className="font-mono text-sm hidden lg:block">contact.exe</span>
        </a>
      </nav>
      
      <div className="p-4 border-t border-dark-300">
        <div className="flex items-center justify-center lg:justify-start gap-3">
          <a href="https://github.com/ouzfeya7" target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg hover:bg-dark-50 text-muted-foreground hover:text-orange-400 transition-colors">
            <GitFork className="w-5 h-5" />
          </a>
          <a href="https://linkedin.com/in/ousmane-faye-3b41192a9" target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg hover:bg-dark-50 text-muted-foreground hover:text-orange-400 transition-colors">
            <Link2 className="w-5 h-5" />
          </a>
          <a href="mailto:fayette0103@gmail.com" className="p-2 rounded-lg hover:bg-dark-50 text-muted-foreground hover:text-orange-400 transition-colors">
            <Mail className="w-5 h-5" />
          </a>
        </div>
      </div>
    </aside>
  );
}
