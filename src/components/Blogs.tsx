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
            <div key={i} className="terminal-card card-hover flex flex-col h-full overflow-hidden">
              {/* Terminal screenshot header image */}
              <div className="relative h-44 overflow-hidden border-b border-[#232323]" style={{ background: '#0d0d0d' }}>
                {blog.pinned && (
                  <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 bg-orange-500/20 border border-orange-500/40 text-orange-400 px-2.5 py-1 rounded-full text-xs font-bold">
                    <Pin className="w-3 h-3" />
                    PINNED
                  </div>
                )}
                {/* Realistic terminal screenshot look */}
                <div className="absolute inset-0 p-4 font-mono text-[9px] leading-relaxed overflow-hidden">
                  <div className="flex items-center gap-4 mb-2 text-gray-600">
                    <span className="text-green-500">user@terminal</span>
                    <span className="text-gray-600">~$</span>
                  </div>
                  {blog.terminalContent.split('\n').map((line, li) => (
                    <div key={li} className="text-orange-500/60">{line}</div>
                  ))}
                </div>
                {/* Gradient overlay for fade effect */}
                <div className="absolute inset-0" style={{
                  background: 'linear-gradient(to bottom, transparent 40%, rgba(20,20,20,0.9) 100%)'
                }}></div>
              </div>

              <div className="p-5 flex flex-col grow">
                <div className="flex items-center gap-4 text-xs text-gray-500 font-mono mb-3">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3 h-3 text-orange-500" />
                    {blog.date}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3 h-3 text-orange-500" />
                    {blog.readTime}
                  </div>
                </div>

                <h3 className="text-lg font-bold text-white mb-3 leading-snug">
                  {blog.title}
                </h3>

                <p className="text-gray-400 text-sm mb-5 grow leading-relaxed line-clamp-3">
                  {blog.description}
                </p>

                {blog.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {blog.tags.map(tag => (
                      <span key={tag} className="flex items-center gap-1 px-2 py-1 text-[10px] font-mono rounded border border-orange-500/20 text-orange-400/80">
                        <Tag className="w-2.5 h-2.5" />
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <a href="#" className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-400 hover:text-orange-300 transition-colors mt-auto w-max">
                  Read article <ChevronRight className="w-4 h-4" />
                </a>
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
