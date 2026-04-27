import { CodeXml, Terminal, Cpu, GitBranch, FolderOpen, BookOpen, Mail } from 'lucide-react';
import { useEffect, useState } from 'react';
import profileImg from '../assets/ma-photo.jpeg';

export function RightNav() {
  const [activeSection, setActiveSection] = useState('hero');

  const navItems = [
    { name: 'Home', icon: CodeXml, href: '#hero', id: 'hero' },
    { name: 'About', icon: Terminal, href: '#about', id: 'about' },
    { name: 'Skills', icon: Cpu, href: '#skills', id: 'skills' },
    { name: 'Experience', icon: GitBranch, href: '#experience', id: 'experience' },
    { name: 'Projects', icon: FolderOpen, href: '#projects', id: 'projects' },
    { name: 'Blogs', icon: BookOpen, href: '#blogs', id: 'blogs' },
    { name: 'Contact', icon: Mail, href: '#contact', id: 'contact' },
  ];

  useEffect(() => {
    const sectionIds = navItems.map((item) => item.id);

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const windowHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;

      // If at the very bottom, force the last section active
      if (scrollY + windowHeight >= docHeight - 10) {
        setActiveSection(sectionIds[sectionIds.length - 1]);
        return;
      }

      // Find which section's top is closest to 30% from top of viewport
      const targetY = scrollY + windowHeight * 0.3;
      let closest = sectionIds[0];
      let closestDist = Infinity;

      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        const top = el.getBoundingClientRect().top + scrollY;
        const dist = Math.abs(top - targetY);
        if (dist < closestDist) {
          closestDist = dist;
          closest = id;
        }
      });

      setActiveSection(closest);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // run on mount

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <div className="fixed right-8 top-1/2 -translate-y-1/2 z-50 hidden lg:flex flex-col items-center gap-8">
        <div className="absolute top-0 bottom-0 w-px bg-white/5 -z-10"></div>
        
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <a key={item.name} href={item.href} className="group relative flex items-center justify-center w-12 h-12 transition-all duration-300 outline-none focus:outline-none" aria-label={item.name}>
              
              {/* Tooltip */}
              <div className="absolute right-16 px-4 py-2 rounded-md bg-[#252526] border border-white/10 shadow-lg text-sm font-mono whitespace-nowrap opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0 pointer-events-none flex items-center gap-2">
                <span className="text-orange-500 font-bold">&gt;</span>
                <span className="text-orange-500 font-bold">{item.name}</span>
              </div>
              
              {/* Dot / Icon */}
              <div className="relative w-full h-full flex items-center justify-center">
                {/* Rotating dashed border for active state */}
                <div className={`absolute inset-0 m-auto rounded-full border-[1.5px] border-orange-500/70 transition-all duration-500 ease-out border-dashed ${isActive ? 'w-full h-full opacity-100 rotate-180 scale-100' : 'w-4 h-4 opacity-0 rotate-0 scale-0'}`}></div>
                
                {/* Inner circle */}
                <div className={`rounded-full transition-all duration-300 ease-out flex items-center justify-center relative z-10 ${isActive ? 'w-9 h-9 bg-[#1e1e1e] border-[1.5px] border-orange-500 text-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.3)]' : 'w-3.5 h-3.5 bg-[#1e1e1e] border border-white/10 group-hover:w-9 group-hover:h-9 group-hover:border-[1.5px] group-hover:border-orange-500/70 group-hover:bg-[#1e1e1e] text-transparent group-hover:text-orange-500'}`}>
                  <item.icon className={`transition-all duration-300 ${isActive ? 'w-4 h-4 opacity-100 scale-100' : 'w-0 h-0 opacity-0 scale-0 group-hover:w-4 group-hover:h-4 group-hover:opacity-100 group-hover:scale-100 text-orange-500'}`} />
                </div>
              </div>
            </a>
          );
        })}
      </div>
      
      {/* Floating Avatar Button */}
      <div className="fixed bottom-8 right-8 z-50 hidden lg:block">
        <a href="#hero" className="relative block w-12 h-12 rounded-full p-1 border border-white/10 bg-[#1e1e1e] hover:border-orange-500/50 transition-colors cursor-pointer group shadow-lg">
          <div className="w-full h-full rounded-full overflow-hidden">
            <img 
              src={profileImg} 
              alt="Ousmane Faye" 
              onError={(e) => { e.currentTarget.src = 'https://ui-avatars.com/api/?name=Ousmane+Faye&background=00f0ff&color=0a0a0a&size=256&bold=true'; }}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
            />
          </div>
          <div className="absolute top-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-[#1e1e1e] group-hover:animate-pulse"></div>
        </a>
      </div>
    </>
  );
}
