import { BookOpen, Calendar, Clock, ChevronRight, Pin, Tag } from 'lucide-react';

const blogs = [
  {
    title: 'AI Agents Are Changing How We Write Software — And Most Devs...',
    description: "AI agents don't just autocomplete your code anymore. They plan, execute, debug, and ship. Here's what that actually means for software...",
    date: 'Feb 10, 2026',
    readTime: '4 min read',
    tags: ['AI', 'SOFTWARE ENGINEERING', 'DEVELOPER TOOLS'],
    pinned: true,
    // terminal screenshot style image
    terminalContent: `user@terminal:~$ ls -l /var/project/src
drwxr-xr-4 apr  600 30 04:32 components/
-rw-r--r-- 4 apr 1094 30% 34:32 app.js
-rw-r--r-- 4 apr 1338 Git commit 42:30 node_modules [loaded 68 hooks
Email [NOTIFY] font: Updated 12 hooks
3.7.1.0→merge: 2.8.0→untitled.js (1.0→in stable)
-rwxrwxrwx 4 apr 150 5 /var/node-tools
> git commit -m "init: hello, world 🚀"`
  },
  {
    title: "Almost Half of AI-Written Code Fails in Production — Here's Why That...",
    description: "A new report found that 44% of AI-generated code breaks when it hits real users. Not in testing. In production. Here's what's actually...",
    date: 'Apr 17, 2026',
    readTime: '6 min read',
    tags: [],
    pinned: true,
    terminalContent: `Traceback (most recent call last):
  File "process_strategy", line 13, in process_str
    results = validate_data(data)
  File "api/1000", line 91, in validate_data
    data_logger.log.event({"process": 1})
  File "Themeader.py", line 35, in validate
    data_agent = new_input.read()
[ERROR] Line 22: results = validate_data(attr=True)
[ERROR] Errno: direxp (q) input/handler (undefined)
[ERROR] Critical Privacy: Process Matter! (undefined)
[ERROR] Memory address violation (ENFORCED)`
  }
];

export function Blogs() {
  return (
    <section id="blogs" className="min-h-screen py-20 px-6 lg:px-16">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-12">
          <BookOpen className="w-5 h-5 text-orange-500" />
          <h2 className="font-mono text-2xl lg:text-3xl font-bold">
            <span className="text-gray-500">$</span> ls -la ~/blogs
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-10">
          {blogs.map((blog, i) => (
            <div key={i} className="relative group cursor-pointer h-full flex flex-col">
              {/* Iridescent border glow on hover */}
              <div className="absolute -inset-px bg-linear-to-tr from-orange-500/0 via-orange-500/0 to-orange-500/0 group-hover:from-orange-500/40 group-hover:via-yellow-500/20 group-hover:to-orange-500/40 rounded-xl z-[-1] opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-md" />
              
              <div className="h-full w-full flex flex-col bg-[#0a0a0a]/90 backdrop-blur-xl border border-orange-500/10 group-hover:border-orange-500/30 transition-colors duration-500 rounded-xl overflow-hidden shadow-2xl">
                 
                {/* Terminal screenshot header image */}
                <div className="relative h-48 overflow-hidden border-b border-orange-500/10 bg-bg-main">
                  {/* Traffic lights and Pinned badge */}
                  <div className="absolute top-0 left-0 w-full px-4 py-2.5 bg-[#111]/80 backdrop-blur-sm border-b border-white/5 flex items-center justify-between z-20">
                    <div className="flex gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-500/80"></div>
                      <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></div>
                      <div className="w-2.5 h-2.5 rounded-full bg-green-500/80"></div>
                    </div>
                    {blog.pinned && (
                      <div className="flex items-center gap-1.5 text-orange-400 text-[10px] font-bold uppercase tracking-widest bg-orange-500/10 px-2 py-0.5 rounded shadow-[0_0_10px_rgba(249,115,22,0.2)]">
                        <Pin className="w-3 h-3" /> Pinned
                      </div>
                    )}
                  </div>

                  {/* Terminal content */}
                  <div className="absolute inset-0 pt-12 px-5 pb-4 font-mono text-[10px] leading-relaxed overflow-hidden group-hover:scale-105 transition-transform duration-700 opacity-70 group-hover:opacity-100">
                    <div className="flex items-center gap-2 mb-2 text-gray-500">
                      <span className="text-orange-400 font-bold">user@system</span>
                      <span className="text-gray-600">~/blogs</span>
                      <span className="text-gray-400">$</span>
                      <span className="text-gray-300">cat post.md</span>
                    </div>
                    {blog.terminalContent.split('\n').map((line, li) => {
                       let colorClass = "text-gray-500";
                       if (line.includes('ERROR') || line.includes('Traceback')) colorClass = "text-red-400/90";
                       else if (line.includes('File ') || line.includes('drwxr')) colorClass = "text-blue-400/80";
                       else if (line.includes('git commit') || line.includes('results =')) colorClass = "text-green-400/80";
                       else colorClass = "text-orange-200/50";

                       return <div key={li} className={`${colorClass} truncate`}>{line}</div>
                    })}
                  </div>
                  {/* Gradient overlay for fade effect */}
                  <div className="absolute inset-0 z-10 pointer-events-none" style={{
                    background: 'linear-gradient(to bottom, transparent 20%, #0a0a0a 100%)'
                  }}></div>
                </div>

                <div className="p-6 flex flex-col grow relative z-20">
                  <div className="flex items-center gap-4 text-xs text-gray-500 font-mono mb-4">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-orange-500/70" />
                      {blog.date}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-orange-500/70" />
                      {blog.readTime}
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-3 leading-snug group-hover:text-orange-300 transition-colors">
                    {blog.title}
                  </h3>

                  <p className="text-gray-400 text-sm mb-6 grow leading-relaxed">
                    {blog.description}
                  </p>

                  {blog.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-6">
                      {blog.tags.map(tag => (
                        <span key={tag} className="px-2 py-1 text-[10px] font-mono rounded bg-orange-500/5 border border-orange-500/20 text-orange-200/70 group-hover:border-orange-500/40 transition-colors">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-orange-400 group-hover:text-orange-300 transition-colors">
                      Read article <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-center">
          <a href="#" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors">
            View all blogs <ChevronRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
