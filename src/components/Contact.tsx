import { useState } from 'react';
import { Mail, Play, CodeXml, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { CodeTypingBlock, type CodeLine } from './CodeTypingBlock';
import emailjs from '@emailjs/browser';

const contactCodeLines: CodeLine[] = [
  { tokens: [{ text: "{", className: "text-gold-300" }] },
  { tokens: [{ text: "  ", className: "text-white" }, { text: "\"status\"", className: "text-teal-400" }, { text: ": ", className: "text-white" }, { text: "\"open_to_work\"", className: "text-teal-300" }, { text: ",", className: "text-white" }] },
  { tokens: [{ text: "  ", className: "text-white" }, { text: "\"email\"", className: "text-teal-400" }, { text: ": ", className: "text-white" }, { text: "\"of.faye7@gmail.com\"", className: "text-teal-300" }, { text: ",", className: "text-white" }] },
  { tokens: [{ text: "  ", className: "text-white" }, { text: "\"phone\"", className: "text-teal-400" }, { text: ": ", className: "text-white" }, { text: "\"+221 77 346 96 16\"", className: "text-teal-300" }, { text: ",", className: "text-white" }] },
  { tokens: [{ text: "  ", className: "text-white" }, { text: "\"socials\"", className: "text-teal-400" }, { text: ": ", className: "text-white" }, { text: "{", className: "text-white" }] },
  { tokens: [{ text: "    ", className: "text-white" }, { text: "\"github\"", className: "text-gold-400" }, { text: ": ", className: "text-white" }, { text: "\"@ouzfeya7\"", className: "text-teal-300" }, { text: ",", className: "text-white" }] },
  { tokens: [{ text: "    ", className: "text-white" }, { text: "\"linkedin\"", className: "text-gold-400" }, { text: ": ", className: "text-white" }, { text: "\"ousmane-faye-3b41192a9\"", className: "text-teal-300" }, { text: ",", className: "text-white" }] },
  { tokens: [{ text: "  },", className: "text-white" }] },
  { tokens: [{ text: "  ", className: "text-white" }, { text: "\"location\"", className: "text-teal-400" }, { text: ": ", className: "text-white" }, { text: "\"Dakar, Rufisque Nord, Sénégal\"", className: "text-teal-300" }] },
  { tokens: [{ text: "}", className: "text-gold-300" }] },
  { tokens: [{ text: "// Waiting for connection...", className: "text-gray-500 italic" }] },
];

export function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');

    try {
      const templateParams = {
        from_name: formData.name,
        from_email: formData.email,
        subject: formData.subject || "Nouveau message de votre portfolio",
        message: formData.message,
        to_name: 'Ousmane Faye'
      };

      const result = await emailjs.send(
        'service_rwgymos',   // A REMPLACER
        'template_7k57ahh',  // A REMPLACER
        templateParams,
        'jdyEqy24Q4ySBfino'    // A REMPLACER
      );

      if (result.text === 'OK') {
        setStatus('success');
        setFormData({ name: '', email: '', subject: '', message: '' });
        setTimeout(() => setStatus('idle'), 5000);
      } else {
        setStatus('error');
        setTimeout(() => setStatus('idle'), 5000);
      }
    } catch (error) {
      console.error('EmailJS Error:', error);
      setStatus('error');
      setTimeout(() => setStatus('idle'), 5000);
    }
  };

  return (
    <section id="contact" className="min-h-screen py-20 px-6 lg:px-12 relative flex flex-col justify-between z-10">
      <div className="max-w-6xl mx-auto w-full grow flex flex-col justify-center">
        <div className="flex items-center gap-4 mb-12">
          <Mail className="w-6 h-6 text-teal-400" />
          <h2 className="font-mono text-2xl lg:text-3xl font-bold">
            <span className="text-teal-500/50">$</span> ./contact.exe
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 items-stretch">

          {/* Left Panel: contact_info.json */}
          <div className="backdrop-blur-xl bg-[#0a0a0a]/60 rounded-xl border border-teal-500/10 shadow-[0_0_30px_rgba(0,240,255,0.05)] overflow-hidden flex flex-col transition-colors duration-500 hover:border-teal-500/30">
            <div className="bg-[#111] px-4 py-3 border-b border-teal-500/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono text-teal-500/70">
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
          <div className="backdrop-blur-xl bg-[#0a0a0a]/60 rounded-xl border border-teal-500/10 shadow-[0_0_30px_rgba(0,240,255,0.05)] overflow-hidden flex flex-col transition-colors duration-500 hover:border-teal-500/30">
            <div className="bg-[#111] px-2 pt-2 border-b border-teal-500/10 flex">
              <div className="bg-[#0a0a0a]/80 border-t-2 border-teal-500 px-4 py-2 rounded-t-md flex items-center gap-2 text-xs font-mono text-gray-300">
                <span className="text-blue-400 font-bold">TS</span>
                sendMessage.ts
                <span className="ml-2 text-gray-500 hover:text-teal-400 transition-colors cursor-pointer">&times;</span>
              </div>
            </div>

            <div className="p-6 flex flex-col grow">
              <div className="flex items-center justify-between mb-8 border-b border-teal-500/10 pb-4">
                <div className="flex items-center gap-2 font-mono text-sm text-gray-400">
                  <Mail className="w-4 h-4 text-teal-400" />
                  mail.compose
                </div>
                <div className="font-mono text-[10px] text-teal-500/50">
                  secure channel
                </div>
              </div>

              <div className="flex justify-between items-center mb-6 font-mono text-xs">
                <div className="text-gray-500">
                  to: <span className="text-teal-400">of.faye7@gmail.com</span>
                </div>
                <div className="text-gray-500">
                  response: <span className="text-teal-300">within 24h</span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 flex flex-col grow">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-mono text-teal-500/70 uppercase tracking-wider">Name</label>
                    <input required type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Your Name" className="w-full bg-[#111]/50 border border-teal-500/10 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-400/50 focus:bg-[#111] font-mono transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-mono text-teal-500/70 uppercase tracking-wider">Email</label>
                    <input required type="email" name="email" value={formData.email} onChange={handleChange} placeholder="your@email.com" className="w-full bg-[#111]/50 border border-teal-500/10 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-400/50 focus:bg-[#111] font-mono transition-all" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono text-teal-500/70 uppercase tracking-wider">Subject</label>
                  <input required type="text" name="subject" value={formData.subject} onChange={handleChange} placeholder="Project inquiry / Collaboration" className="w-full bg-[#111]/50 border border-teal-500/10 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-400/50 focus:bg-[#111] font-mono transition-all" />
                </div>

                <div className="space-y-1.5 grow flex flex-col">
                  <label className="block text-[10px] font-mono text-teal-500/70 uppercase tracking-wider">Message</label>
                  <textarea
                    required
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell me about your project, timeline, and goals..."
                    className="w-full bg-[#111]/50 border border-teal-500/10 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-400/50 focus:bg-[#111] font-mono grow min-h-[120px] resize-none transition-all"
                  ></textarea>
                </div>

                <div className="text-[10px] font-mono text-teal-500/40 mt-2 mb-4 flex items-center justify-between">
                  <span>// Protected by spam filters and rate limits</span>

                  {status === 'success' && (
                    <span className="text-green-400 flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Message Sent!</span>
                  )}
                  {status === 'error' && (
                    <span className="text-red-400 flex items-center gap-1"><XCircle className="w-3 h-3" /> Sending Failed</span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className={`group flex items-center justify-center gap-2 w-max px-6 py-2.5 rounded-md transition-all duration-300 mt-auto ${status === 'loading'
                    ? 'bg-teal-500/20 border-teal-500/50 cursor-not-allowed'
                    : 'bg-teal-500/10 border-teal-500/30 hover:bg-teal-500/20 hover:border-teal-400'
                    } border`}
                >
                  {status === 'loading' ? (
                    <Loader2 className="w-3.5 h-3.5 text-teal-400 animate-spin" />
                  ) : (
                    <Play className="w-3.5 h-3.5 text-teal-400 group-hover:scale-110 transition-transform" />
                  )}
                  <span className="font-mono text-xs font-bold text-teal-400 tracking-wider">
                    {status === 'loading' ? 'SENDING...' : 'SEND MESSAGE'}
                  </span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="w-full mt-24 pt-8 border-t border-teal-500/10 flex flex-col items-center justify-center gap-4 text-center pb-8 lg:pb-0 relative z-10 backdrop-blur-sm">
        <div className="flex items-center justify-center gap-2 text-lg font-bold font-mono">
          <CodeXml className="w-5 h-5 text-teal-400" />
          <span className="text-teal-400">&lt;/&gt;</span>
          <span className="text-white">Ousmane Faye</span>
          <span className="text-gray-500">|</span>
          <span className="text-gold-400">Élève Ingénieur Informatique</span>
        </div>
        <p className="font-mono text-xs text-gray-500">
          Built with &lt;3 using React, Three.js &amp; Tailwind
        </p>
        <p className="font-mono text-[10px] text-teal-500/50">
          &copy; 2026 Ousmane Faye. Tous droits réservés.
        </p>
      </footer>
    </section>
  );
}
