import { FolderOpen, Book, Star, ExternalLink, GitFork } from 'lucide-react';

const repositories = [
  { name: 'Momin 786', language: 'JavaScript', color: '#f1e05a', updated: 'Updated 12 days ago', url: 'https://github.com/Momin-786/Momin-786' },
  { name: 'Stormly WeatherWeb', language: 'JavaScript', color: '#f1e05a', updated: 'Updated 1 months ago', url: 'https://github.com/Momin-786/Stormly_WeatherWeb' },
  { name: 'WorkForge', language: 'JavaScript', color: '#f1e05a', updated: 'Updated 1 months ago', url: 'https://github.com/Momin-786/WorkForge' },
  { name: 'Principles In Code', language: 'Java', color: '#b07219', updated: 'Updated 1 months ago', url: 'https://github.com/Momin-786/principles-in-code' },
  { name: 'Ledgerly', language: 'JavaScript', color: '#f1e05a', updated: 'Updated 1 months ago', url: 'https://github.com/Momin-786/Ledgerly' },
  { name: 'Cyber Strike Unity', language: 'Mathematica', color: '#dd1100', updated: 'Updated 1 months ago', url: 'https://github.com/Momin-786/Cyber_Strike_-Unity-' },
  { name: 'Modito Online Code Editor', language: 'JavaScript', color: '#f1e05a', updated: 'Updated 1 months ago', url: 'https://github.com/Momin-786/Modito-Online_Code_Editor' },
  { name: 'Hammerr Bidding', language: 'JavaScript', color: '#f1e05a', updated: 'Updated 1 months ago', url: 'https://github.com/Momin-786/Hammerr_Bidding-' },
  { name: 'Shopwave Flutter', language: 'Dart', color: '#00B4AB', updated: 'Updated 1 months ago', url: 'https://github.com/Momin-786/Shopwave_Flutter' },
];

const pinnedProjects = [
  {
    name: 'TrackMate Journey Tracking',
    description: 'Production-ready cross-platform journey tracking platform with real-time GPS tracking, intelligent fuel estimation, social features, and multi-mode transport...',
    language: 'Spring Boot', color: '#f1e05a',
    stars: 23, forks: 10,
    tags: ['Spring Boot', 'Java', 'Kafka', 'PostgreSQL', 'ScyllaDB', 'Redis', 'React', 'Flutter'],
    github: '#', demo: '#'
  },
  {
    name: 'Ripple',
    description: 'Ripple is a production-ready, decentralized peer-to-peer messaging application that operates entirely over Bluetooth Low Energy (BLE) mesh networks.',
    language: 'Flutter', color: '#54c5f8',
    stars: 54, forks: 9,
    tags: ['Flutter', 'Next.js', 'TypeScript', 'Kotlin', 'Bluetooth Low Energy', 'X25519'],
    github: '#', demo: '#'
  },
  {
    name: 'StockLens',
    description: 'AI-Powered Stock Market Analysis and Investment Advisor. This application is not for real trading, but rather a mock analytical platform for educational and decision...',
    language: 'React', color: '#61dafb',
    stars: 57, forks: 12,
    tags: ['React', 'TypeScript', 'Python', 'TensorFlow', 'PostgreSQL', 'Node.js', 'Express'],
    github: '#', demo: '#'
  },
  {
    name: 'ResuMate',
    description: "A full-stack resume builder application that allows users to create ATS-optimized resumes in minutes. It features real-time previews, professional templates, smart writi...",
    language: 'Next.js 14', color: '#f1e05a',
    stars: 36, forks: 20,
    tags: ['Next.js 14', 'React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Google Gemini API', 'Framer Motion'],
    github: '#', demo: '#'
  }
];

export function Projects() {
  return (
    <section id="projects" className="min-h-screen py-20 px-6 lg:px-16">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-12">
          <FolderOpen className="w-5 h-5 text-orange-500" />
          <h2 className="font-mono text-2xl lg:text-3xl font-bold">
            <span className="text-gray-500">$</span> ls -la ~/projects
          </h2>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          
          {/* Left — Repositories */}
          <div className="w-full lg:w-[320px] shrink-0 terminal-card overflow-hidden">
            <div className="px-4 py-3 border-b border-[#232323] flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-200">
                <Book className="w-4 h-4 text-gray-400" />
                Repositories
              </div>
              <span className="text-xs text-gray-400 bg-[#232323] px-2 py-0.5 rounded-full font-mono">
                {repositories.length}
              </span>
            </div>
            <div className="divide-y divide-[#232323] max-h-[520px] overflow-y-auto">
              {repositories.map((repo, i) => (
                <a key={i} href={repo.url} target="_blank" rel="noopener noreferrer"
                  className="block px-4 py-3 hover:bg-[#1e1e1e] transition-colors group">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-semibold text-orange-400 group-hover:underline truncate max-w-[180px]">
                      {repo.name}
                    </span>
                    <span className="text-[10px] border border-[#333] rounded-full px-2 py-0.5 text-gray-500">
                      Public
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: repo.color }}></span>
                      {repo.language}
                    </div>
                    <span>{repo.updated}</span>
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* Right — Pinned Projects */}
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-5">
              <span className="text-xs font-bold tracking-widest text-gray-400 uppercase">Pinned Projects</span>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {pinnedProjects.map((project, i) => (
                <div key={i} className="terminal-card p-5 card-hover flex flex-col h-full">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <FolderOpen className="w-4 h-4 text-gray-500 group-hover:text-orange-400" />
                      <span className="font-semibold text-orange-400 text-base">
                        {project.name}
                      </span>
                    </div>
                    <span className="text-[10px] border border-[#333] rounded-full px-2 py-0.5 text-gray-500 whitespace-nowrap ml-2">
                      Public
                    </span>
                  </div>

                  <p className="text-gray-400 text-sm mb-4 grow leading-relaxed line-clamp-3">
                    {project.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {project.tags.slice(0, 5).map(tag => (
                      <span key={tag} className="px-2 py-0.5 text-[10px] font-mono rounded border border-[#333] text-gray-400">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-4 mt-auto pt-3 border-t border-[#232323] text-xs text-gray-500">
                    <div className="flex items-center gap-1.5 flex-1">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: project.color }}></span>
                      <span>{project.language}</span>
                    </div>
                    <div className="flex items-center gap-1 hover:text-orange-400 cursor-pointer">
                      <Star className="w-3.5 h-3.5" />
                      {project.stars}
                    </div>
                    <div className="flex items-center gap-1 hover:text-orange-400 cursor-pointer">
                      <GitFork className="w-3.5 h-3.5" />
                      {project.forks}
                    </div>
                    <a href={project.demo} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-1 px-3 py-1 rounded border border-[#333] hover:border-orange-500/50 hover:text-orange-400 transition-colors">
                      Demo <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-center mt-8">
              <a href="https://github.com/Momin-786" target="_blank" rel="noopener noreferrer"
                className="text-sm text-gray-400 hover:text-white flex items-center gap-2 transition-colors">
                View all repositories <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
