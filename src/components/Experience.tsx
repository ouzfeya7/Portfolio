import { GitBranch, Calendar, FileCode, GitCommitHorizontal } from 'lucide-react';

export function Experience() {
  return (
    <section id="experience" className="min-h-screen py-20 px-6 lg:px-12 relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-20 pointer-events-none"></div>
      
      <div className="max-w-5xl mx-auto relative z-10">
        <div className="flex items-center gap-4 mb-16 animate-on-scroll">
          <GitBranch className="w-6 h-6 text-orange-400" />
          <h2 className="font-mono text-2xl lg:text-3xl font-bold">
            <span className="text-muted-foreground">$</span> git log --stat --oneline
          </h2>
        </div>
        
        <div className="relative pl-8 lg:pl-0">
          <div className="absolute left-8 lg:left-1/2 top-0 bottom-0 w-px bg-orange-900/50 transform -translate-x-1/2 hidden lg:block"></div>
          <div className="absolute left-8 top-0 bottom-0 w-px bg-orange-900/50 lg:hidden"></div>
          
          <div className="space-y-16">
            {/* Experience 1 */}
            <div className="git-commit relative flex flex-col lg:flex-row-reverse items-center gap-10">
              <div className="hidden lg:flex w-1/2 justify-start">
                <div className="flex items-center gap-2 bg-[#1e1e1e] px-4 py-2 rounded-full border border-orange-500/20">
                  <Calendar className="w-3.5 h-3.5 text-orange-400" />
                  <span className="font-mono text-xs text-gray-400">2024-05 - Present</span>
                </div>
              </div>
              
              <div className="absolute left-8 lg:left-1/2 transform -translate-x-1/2 flex items-center justify-center z-10">
                <div className="w-4 h-4 rounded-full bg-dark-200 border-2 border-orange-500 relative ring-4 ring-dark-100">
                  <div className="absolute inset-0 bg-orange-400 rounded-full opacity-20"></div>
                </div>
              </div>
              
              <div className="w-full lg:w-1/2 pl-12 lg:pl-0">
                <div className="relative group lg:mr-10">
                  <div className="hidden lg:block absolute top-6 w-10 h-px bg-orange-500/30 -right-10"></div>
                  <div className="bg-[#1e1e1e] rounded-lg border border-dark-300 overflow-hidden hover:border-orange-500/30 transition-all duration-300 shadow-xl group-hover:shadow-2xl hover:-translate-y-1">
                    <div className="bg-[#252526] px-4 py-2 border-b border-dark-300 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs text-yellow-500">a1b2ca2</span>
                        <span className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 text-[10px] font-mono border border-blue-500/20">HEAD -&gt; engineer</span>
                      </div>
                      <span className="font-mono text-[10px] text-gray-500">EboSoft Solutions</span>
                    </div>
                    
                    <div className="p-6">
                      <div className="lg:hidden mb-4 flex items-center gap-2 text-xs text-gray-500 font-mono">
                        <Calendar className="w-3 h-3" />
                        2024-05 - Present
                      </div>
                      <h3 className="text-lg font-bold text-white mb-1 group-hover:text-orange-400 transition-colors">
                        Full Stack Engineer <span className="text-gray-500 font-normal text-sm">@ EboSoft Solutions</span>
                      </h3>
                      <div className="mt-4 space-y-2 font-mono text-sm text-gray-400">
                        <p className="leading-relaxed border-l-2 border-orange-500/20 pl-4 py-1">
                          Leading end-to-end development of scalable web applications and POS systems using React, Next.js, NestJS, and Spring Boot. Architecting cloud infrastructure on AWS with Docker, ensuring performance and reliability across both enterprise and retail-facing products.
                        </p>
                      </div>
                      <div className="mt-6 flex flex-wrap gap-2">
                        {['React', 'Next.js', 'TypeScript', 'NestJS', 'Spring Boot', 'MongoDB', 'AWS', 'Docker', 'Git', 'Jira', 'Figma'].map(tech => (
                          <span key={tech} className="px-2 py-1 text-[10px] font-mono rounded bg-orange-500/5 text-orange-300 border border-orange-500/20">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div className="bg-[#111] px-4 py-2 border-t border-dark-300 flex items-center gap-4 text-[10px] font-mono text-gray-500">
                      <div className="flex items-center gap-1">
                        <FileCode className="w-3 h-3" />
                        <span>11 files changed</span>
                      </div>
                      <div className="flex items-center gap-1 text-green-500/80">
                        <span>+100 insertions</span>
                      </div>
                      <div className="flex items-center gap-1 text-red-500/80">
                        <span>-10 deletions</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Experience 2 */}
            <div className="git-commit relative flex flex-col lg:flex-row items-center gap-10 ">
              <div className="hidden lg:flex w-1/2 justify-end">
                <div className="flex items-center gap-2 bg-[#1e1e1e] px-4 py-2 rounded-full border border-orange-500/20">
                  <Calendar className="w-3.5 h-3.5 text-orange-400" />
                  <span className="font-mono text-xs text-gray-400">2022-06 - 2024-05</span>
                </div>
              </div>
              
              <div className="absolute left-8 lg:left-1/2 transform -translate-x-1/2 flex items-center justify-center z-10">
                <div className="w-4 h-4 rounded-full bg-dark-200 border-2 border-orange-500 relative ring-4 ring-dark-100">
                  <div className="absolute inset-0 bg-orange-400 rounded-full opacity-20"></div>
                </div>
              </div>
              
              <div className="w-full lg:w-1/2 pl-12 lg:pl-0">
                <div className="relative group lg:ml-10">
                  <div className="hidden lg:block absolute top-6 w-10 h-px bg-orange-500/30 -left-10"></div>
                  <div className="bg-[#1e1e1e] rounded-lg border border-dark-300 overflow-hidden hover:border-orange-500/30 transition-all duration-300 shadow-xl group-hover:shadow-2xl hover:-translate-y-1">
                    <div className="bg-[#252526] px-4 py-2 border-b border-dark-300 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs text-yellow-500">a1b2ca1</span>
                        <span className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 text-[10px] font-mono border border-blue-500/20">HEAD -&gt; developer</span>
                      </div>
                      <span className="font-mono text-[10px] text-gray-500">Freelance - Upwork/ Fiverr</span>
                    </div>
                    
                    <div className="p-6">
                      <div className="lg:hidden mb-4 flex items-center gap-2 text-xs text-gray-500 font-mono">
                        <Calendar className="w-3 h-3" />
                        2022-06 - 2024-05
                      </div>
                      <h3 className="text-lg font-bold text-white mb-1 group-hover:text-orange-400 transition-colors">
                        Full Stack Developer <span className="text-gray-500 font-normal text-sm">@ Freelance - Upwork/ Fiverr</span>
                      </h3>
                      <div className="mt-4 space-y-2 font-mono text-sm text-gray-400">
                        <p className="leading-relaxed border-l-2 border-orange-500/20 pl-4 py-1">
                          Developed and maintained web applications
                        </p>
                      </div>
                      <div className="mt-6 flex flex-wrap gap-2">
                        {['JavaScript', 'Express', 'PostgreSQL', 'React'].map(tech => (
                          <span key={tech} className="px-2 py-1 text-[10px] font-mono rounded bg-orange-500/5 text-orange-300 border border-orange-500/20">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div className="bg-[#111] px-4 py-2 border-t border-dark-300 flex items-center gap-4 text-[10px] font-mono text-gray-500">
                      <div className="flex items-center gap-1">
                        <FileCode className="w-3 h-3" />
                        <span>4 files changed</span>
                      </div>
                      <div className="flex items-center gap-1 text-green-500/80">
                        <span>+120 insertions</span>
                      </div>
                      <div className="flex items-center gap-1 text-red-500/80">
                        <span>-15 deletions</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
          </div>
          
          <div className="mt-16 text-center relative z-10">
            <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1e1e1e] border border-dark-300 text-xs font-mono text-gray-400 hover:text-orange-400 transition-colors hover:border-orange-500/50 cursor-pointer">
              <GitCommitHorizontal className="w-4 h-4" />
              <span>Initial Commit (Hello World)</span>
            </div>
          </div>
          
        </div>
      </div>
    </section>
  );
}
