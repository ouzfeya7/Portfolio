import { Mail, Play, CodeXml } from 'lucide-react';
import { CodeTypingBlock, type CodeLine } from './CodeTypingBlock';

const contactCodeLines: CodeLine[] = [
  { tokens: [ {text: "{", className: "text-yellow-300"} ] },
  { tokens: [ {text: "  ", className: "text-white"}, {text: "\"status\"", className: "text-orange-400"}, {text: ": ", className: "text-white"}, {text: "\"open_to_work\"", className: "text-green-400"}, {text: ",", className: "text-white"} ] },
  { tokens: [ {text: "  ", className: "text-white"}, {text: "\"email\"", className: "text-orange-400"}, {text: ": ", className: "text-white"}, {text: "\"hi@abdulmomin.dev\"", className: "text-green-400"}, {text: ",", className: "text-white"} ] },
  { tokens: [ {text: "  ", className: "text-white"}, {text: "\"socials\"", className: "text-orange-400"}, {text: ": ", className: "text-white"}, {text: "{", className: "text-white"} ] },
  { tokens: [ {text: "    ", className: "text-white"}, {text: "\"github\"", className: "text-orange-400"}, {text: ": ", className: "text-white"}, {text: "\"@Momin-786\"", className: "text-green-400"}, {text: ",", className: "text-white"} ] },
  { tokens: [ {text: "    ", className: "text-white"}, {text: "\"linkedin\"", className: "text-orange-400"}, {text: ": ", className: "text-white"}, {text: "\"@abdul-momin7863\"", className: "text-green-400"}, {text: ",", className: "text-white"} ] },
  { tokens: [ {text: "    ", className: "text-white"}, {text: "\"twitter\"", className: "text-orange-400"}, {text: ": ", className: "text-white"}, {text: "\"@abdulmomin7863\"", className: "text-green-400"} ] },
  { tokens: [ {text: "  },", className: "text-white"} ] },
  { tokens: [ {text: "  ", className: "text-white"}, {text: "\"location\"", className: "text-orange-400"}, {text: ": ", className: "text-white"}, {text: "\"Gujranwala, Pakistan\"", className: "text-green-400"} ] },
  { tokens: [ {text: "}", className: "text-yellow-300"} ] },
  { tokens: [ {text: "// Waiting for connection...", className: "text-gray-500 italic"} ] },
];

export function Contact() {
  return (
    <section id="contact" className="min-h-screen py-20 px-6 lg:px-12 relative flex flex-col justify-between">
      <div className="max-w-6xl mx-auto w-full grow flex flex-col justify-center">
        <div className="flex items-center gap-4 mb-12">
          <Mail className="w-6 h-6 text-orange-400" />
          <h2 className="font-mono text-2xl lg:text-3xl font-bold">
            <span className="text-gray-500">$</span> ./contact.exe
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 items-stretch">

          {/* Left Panel: contact_info.json */}
          <div className="bg-[#1e1e1e] rounded-xl border border-card-border shadow-xl overflow-hidden flex flex-col">
            <div className="bg-[#252526] px-4 py-3 border-b border-card-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono text-gray-400">
                <CodeXml className="w-3.5 h-3.5" />
                contact_info.json
              </div>
              <div className="w-12"></div>
            </div>
            <div className="p-6 overflow-x-auto">
              <CodeTypingBlock lines={contactCodeLines} typingSpeed={100} initialDelay={600} />
            </div>
          </div>

          {/* Right Panel: sendMessage.ts */}
          <div className="bg-[#1e1e1e] rounded-xl border border-card-border shadow-xl overflow-hidden flex flex-col">
            <div className="bg-[#252526] px-2 pt-2 border-b border-card-border flex">
              <div className="bg-[#1e1e1e] border-t-2 border-orange-500 px-4 py-2 rounded-t-md flex items-center gap-2 text-xs font-mono text-gray-300">
                <span className="text-blue-400 font-bold">TS</span>
                sendMessage.ts
                <span className="ml-2 text-gray-500 hover:text-white cursor-pointer">&times;</span>
              </div>
            </div>

            <div className="p-6 flex flex-col grow">
              <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-4">
                <div className="flex items-center gap-2 font-mono text-sm text-gray-400">
                  <Mail className="w-4 h-4 text-orange-400" />
                  mail.compose
                </div>
                <div className="font-mono text-[10px] text-gray-500">
                  secure channel
                </div>
              </div>

              <div className="flex justify-between items-center mb-6 font-mono text-xs">
                <div className="text-gray-500">
                  to: <span className="text-orange-400">hi@abdulmomin.dev</span>
                </div>
                <div className="text-gray-500">
                  response: <span className="text-green-400">within 24h</span>
                </div>
              </div>

              <form className="space-y-4 flex flex-col grow">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-mono text-gray-500 uppercase tracking-wider">Name</label>
                    <input type="text" placeholder="Your Name" className="w-full bg-[#111] border border-card-border rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500/50 font-mono transition-colors" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-mono text-gray-500 uppercase tracking-wider">Email</label>
                    <input type="email" placeholder="your@email.com" className="w-full bg-[#111] border border-card-border rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500/50 font-mono transition-colors" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono text-gray-500 uppercase tracking-wider">Subject</label>
                  <input type="text" placeholder="Project inquiry / Collaboration" className="w-full bg-[#111] border border-card-border rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500/50 font-mono transition-colors" />
                </div>

                <div className="space-y-1.5 grow flex flex-col">
                  <label className="block text-[10px] font-mono text-gray-500 uppercase tracking-wider">Message</label>
                  <textarea
                    placeholder="Tell me about your project, timeline, and goals..."
                    className="w-full bg-[#111] border border-card-border rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500/50 font-mono grow min-h-[120px] resize-none transition-colors"
                  ></textarea>
                </div>

                <div className="text-[10px] font-mono text-gray-600 mt-2 mb-4">
                  // Protected by spam filters and rate limits
                </div>

                <button type="button" className="group flex items-center justify-center gap-2 w-max px-6 py-2.5 bg-orange-500/10 border border-orange-500/30 rounded-md hover:bg-orange-500/20 hover:border-orange-500/50 transition-all duration-300 mt-auto">
                  <Play className="w-3.5 h-3.5 text-orange-400 group-hover:scale-110 transition-transform" />
                  <span className="font-mono text-xs font-bold text-orange-400 tracking-wider">SEND MESSAGE</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="w-full mt-24 pt-8 border-t border-card-border flex flex-col items-center justify-center gap-4 text-center pb-8 lg:pb-0">
        <div className="flex items-center justify-center gap-2 text-lg font-bold font-mono">
          <CodeXml className="w-5 h-5 text-orange-400" />
          <span className="text-orange-400">&lt;/&gt;</span>
          <span className="text-white">Abdul Momin</span>
          <span className="text-gray-500">|</span>
          <span className="text-gray-400">Software Engineer</span>
        </div>
        <p className="font-mono text-xs text-gray-500">
          Built with &lt;3 using Next.js, TypeScript &amp; Tailwind
        </p>
        <p className="font-mono text-[10px] text-gray-600">
          &copy; 2026 Abdul Momin. All rights reserved.
        </p>
      </footer>
    </section>
  );
}
