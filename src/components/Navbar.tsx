import { useState, useEffect } from 'react';
import { Terminal, Code, GitBranch, Folder, User } from 'lucide-react';
import { motion } from 'framer-motion';

export function Navbar() {
  const [activeSection, setActiveSection] = useState('hero');

  useEffect(() => {
    const handleScroll = () => {
      const sections = ['hero', 'about', 'skills', 'experience', 'projects'];
      let current = 'hero';
      
      for (const section of sections) {
        const element = document.getElementById(section);
        if (element && window.scrollY >= element.offsetTop - window.innerHeight / 2) {
          current = section;
        }
      }
      setActiveSection(current);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'System.Init', id: 'hero', icon: Code },
    { name: 'About.system', id: 'about', icon: Terminal },
    { name: 'Skills.json', id: 'skills', icon: Code },
    { name: 'Experience', id: 'experience', icon: GitBranch },
    { name: 'Projects', id: 'projects', icon: Folder },
  ];

  return (
    <nav className="fixed right-6 top-0 h-full z-50 hidden md:flex flex-col items-center justify-center">
      <div className="absolute w-px h-3/4 bg-border -z-10"></div>
      
      <div className="flex flex-col items-center gap-6">
        {navLinks.map((link) => {
          const isActive = activeSection === link.id;
          const Icon = link.icon;
          
          return (
            <a
              key={link.name}
              href={`#${link.id}`}
              className="relative group flex items-center justify-center"
            >
              <div className={`nav-dot-container ${isActive ? 'active' : ''}`}>
                {isActive ? (
                  <Icon size={14} className="text-primary z-10" />
                ) : (
                  <div className="nav-dot"></div>
                )}
              </div>
              
              {isActive && (
                <motion.span 
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="absolute right-full mr-4 px-3 py-1 bg-card-bg border border-border text-primary text-xs font-mono rounded"
                >
                  &gt; {link.name.split('.')[0]}
                </motion.span>
              )}
            </a>
          );
        })}

        {/* Profile picture at bottom */}
        <div className="mt-12 nav-dot-container">
          <div className="w-8 h-8 rounded-full border border-border overflow-hidden bg-card-bg p-0.5">
            <div className="w-full h-full rounded-full bg-border flex items-center justify-center">
               <User size={16} className="text-gray-400" />
            </div>
          </div>
          <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full"></div>
        </div>
      </div>
    </nav>
  );
}
