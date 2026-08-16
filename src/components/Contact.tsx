import { useState } from 'react';
import { Mail, Play, CodeXml, Loader2, CheckCircle, XCircle, Zap } from 'lucide-react';
import { CodeTypingBlock, type CodeLine } from './CodeTypingBlock';
import { useAutosave } from '../hooks/useAutosave';
import { contactSchema, type ContactFormData } from '../lib/validations/contact';
import { Turnstile } from '@marsidev/react-turnstile';

// Inline SVG icons not available in this version of lucide-react
function GithubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

// ── Contact info code snippet ─────────────────────────────────────────────
const contactCodeLines: CodeLine[] = [
  { tokens: [{ text: '{', className: 'text-yellow-300' }] },
  {
    tokens: [
      { text: '  ', className: 'text-white' },
      { text: '"statut"', className: 'text-teal-400' },
      { text: ': ', className: 'text-white' },
      { text: '"disponible_pour_stage"', className: 'text-teal-300' },
      { text: ',', className: 'text-white' },
    ],
  },
  {
    tokens: [
      { text: '  ', className: 'text-white' },
      { text: '"email"', className: 'text-teal-400' },
      { text: ': ', className: 'text-white' },
      { text: '"fayette0103@gmail.com"', className: 'text-teal-300' },
      { text: ',', className: 'text-white' },
    ],
  },
  {
    tokens: [
      { text: '  ', className: 'text-white' },
      { text: '"temps_reponse"', className: 'text-teal-400' },
      { text: ': ', className: 'text-white' },
      { text: '"sous 24h"', className: 'text-teal-300' },
      { text: ',', className: 'text-white' },
    ],
  },
  {
    tokens: [
      { text: '  ', className: 'text-white' },
      { text: '"socials"', className: 'text-teal-400' },
      { text: ': ', className: 'text-white' },
      { text: '{', className: 'text-white' },
    ],
  },
  {
    tokens: [
      { text: '    ', className: 'text-white' },
      { text: '"github"', className: 'text-yellow-400' },
      { text: ': ', className: 'text-white' },
      { text: '"@ouzfeya7"', className: 'text-teal-300' },
      { text: ',', className: 'text-white' },
    ],
  },
  {
    tokens: [
      { text: '    ', className: 'text-white' },
      { text: '"linkedin"', className: 'text-yellow-400' },
      { text: ': ', className: 'text-white' },
      { text: '"ousmane-faye-3b41192a9"', className: 'text-teal-300' },
      { text: ',', className: 'text-white' },
    ],
  },
  { tokens: [{ text: '  },', className: 'text-white' }] },
  {
    tokens: [
      { text: '  ', className: 'text-white' },
      { text: '"location"', className: 'text-teal-400' },
      { text: ': ', className: 'text-white' },
      { text: '"Dakar, Sénégal"', className: 'text-teal-300' },
    ],
  },
  { tokens: [{ text: '}', className: 'text-yellow-300' }] },
  { tokens: [{ text: '// Prêt pour la connexion...', className: 'text-gray-500 italic' }] },
];

export function Contact() {
  const [formData, setFormData, clearFormData] = useAutosave<Partial<ContactFormData>>('portfolio-contact-draft', {
    name: '',
    email: '',
    subject: '',
    message: '',
    // Note: _hp (honeypot) is intentionally NOT saved/restored from localStorage
  });

  // Always reset honeypot to '' regardless of what localStorage may contain
  const safeFormData = { ...formData, _hp: '' };

  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormData, string>>>({});
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [turnstileToken, setTurnstileToken] = useState<string>('');
  const [startTime] = useState<number>(() => Date.now());

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof ContactFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validate = (): boolean => {
    // Inject Turnstile token and Time-to-fill for validation
    const dataToValidate = {
      ...safeFormData,
      cfTurnstileResponse: turnstileToken,
      timeToFill: Date.now() - startTime,
    };

    const result = contactSchema.safeParse(dataToValidate);
    
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      const newErrors: Partial<Record<keyof ContactFormData, string>> = {};
      
      (Object.keys(fieldErrors) as Array<keyof ContactFormData>).forEach((key) => {
        const issues = fieldErrors[key];
        if (issues && issues.length > 0) {
          newErrors[key] = issues[0];
        }
      });
      
      setErrors(newErrors);
      return false;
    }
    
    setErrors({});
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }

    setStatus('loading');
    
    try {
      const payload = {
        ...safeFormData,
        cfTurnstileResponse: turnstileToken,
        timeToFill: Date.now() - startTime,
      };

      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const contentType = response.headers.get('content-type');
      let result;
      if (contentType && contentType.includes('application/json')) {
        result = await response.json();
      } else {
        result = { success: false, error: `Erreur serveur: ${response.statusText}` };
      }

      if (response.ok && result.success) {
        setStatus('success');
        clearFormData();
        setTimeout(() => setStatus('idle'), 5000);
      } else {
        console.error('API Error:', result.error || 'Unknown error');
        setStatus('error');
        setTimeout(() => setStatus('idle'), 5000);
      }
    } catch (error) {
      console.error('Network Error:', error);
      setStatus('error');
      setTimeout(() => setStatus('idle'), 5000);
    }
  };

  const inputClass = (field: keyof ContactFormData) =>
    `w-full bg-[#111]/50 border rounded-md px-3 py-2 text-sm text-white placeholder:text-gray-600 focus:outline-none font-mono transition-all ${
      errors[field]
        ? 'border-red-500/60 focus:border-red-400 focus:ring-1 focus:ring-red-400/30'
        : 'border-teal-500/10 focus:border-teal-400/50 focus:bg-[#111] focus:ring-1 focus:ring-teal-400/20'
    }`;

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="min-h-screen py-16 sm:py-20 px-4 sm:px-6 lg:px-12 relative flex flex-col justify-between z-10"
    >
      <div className="max-w-6xl mx-auto w-full grow flex flex-col justify-center">
        {/* Section header */}
        <div className="flex items-center gap-4 mb-12">
          <Mail className="w-6 h-6 text-teal-400" aria-hidden="true" />
          <h2
            id="contact-heading"
            className="font-mono text-2xl lg:text-3xl font-bold"
          >
            <span className="text-teal-500/50" aria-hidden="true">$</span> ./contact.sh
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 items-stretch">
          {/* ── Left — Contact info ── */}
          <div className="backdrop-blur-xl bg-[#0a0a0a]/60 rounded-xl border border-teal-500/10 shadow-[0_0_30px_rgba(0,240,255,0.05)] overflow-hidden flex flex-col transition-colors duration-500 hover:border-teal-500/30">
            <div
              className="bg-[#111] px-4 py-3 border-b border-teal-500/10 flex items-center justify-between"
              aria-hidden="true"
            >
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <div className="w-3 h-3 rounded-full bg-green-500/80" />
              </div>
              <div className="flex items-center gap-2 text-xs font-mono text-teal-500/70">
                <CodeXml className="w-3.5 h-3.5" />
                contact_info.json
              </div>
              <div className="w-12" />
            </div>
            <div data-lenis-prevent="true" className="p-6 overflow-x-auto overscroll-contain touch-pan-x grow relative">
              <CodeTypingBlock lines={contactCodeLines} typingSpeed={80} initialDelay={400} />
            </div>

            {/* Social links */}
            <div className="p-6 pt-0 flex gap-3 mt-auto">
              <a
                href="https://github.com/ouzfeya7"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile — @ouzfeya7 (opens in new tab)"
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 text-gray-300 hover:text-white transition-all text-sm font-mono"
              >
                <GithubIcon className="w-4 h-4" />
                GitHub
              </a>
              <a
                href="https://linkedin.com/in/ousmane-faye-3b41192a9"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile — Ousmane Faye (opens in new tab)"
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10 hover:border-blue-500/40 text-blue-400 hover:text-blue-300 transition-all text-sm font-mono"
              >
                <LinkedinIcon className="w-4 h-4" />
                LinkedIn
              </a>
            </div>
          </div>

          {/* ── Right — Contact form ── */}
          <div className="backdrop-blur-xl bg-[#0a0a0a]/60 rounded-xl border border-teal-500/10 shadow-[0_0_30px_rgba(0,240,255,0.05)] overflow-hidden flex flex-col transition-colors duration-500 hover:border-teal-500/30">
            <div className="bg-[#111] px-2 pt-2 border-b border-teal-500/10 flex" aria-hidden="true">
              <div className="bg-[#0a0a0a]/80 border-t-2 border-teal-500 px-4 py-2 rounded-t-md flex items-center gap-2 text-xs font-mono text-gray-300">
                <span className="text-blue-400 font-bold">TS</span>
                sendMessage.ts
              </div>
            </div>

            <div className="p-6 flex flex-col grow">
              <div className="flex items-center justify-between mb-6 border-b border-teal-500/10 pb-4">
                <div className="flex items-center gap-2 font-mono text-sm text-gray-400">
                  <Mail className="w-4 h-4 text-teal-400" aria-hidden="true" />
                  <span>Rédiger un message</span>
                </div>
                <div className="font-mono text-[10px] text-teal-500/50">canal ultra-sécurisé</div>
              </div>

              <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-4 flex flex-col grow relative"
                aria-label="Formulaire de contact"
              >
                {/* HONEYPOT - Hidden from UI, visible to bots */}
                <div className="absolute opacity-0 -z-50 -left-2499.75" aria-hidden="true">
                  <label htmlFor="_hp">Ne pas remplir ce champ</label>
                  <input
                    type="text"
                    id="_hp"
                    name="_hp"
                    defaultValue=""
                    tabIndex={-1}
                    autoComplete="off"
                    readOnly
                  />
                </div>

                {/* Name + Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="contact-name" className="block text-[10px] font-mono text-teal-500/70 uppercase tracking-wider">
                      Nom <span className="text-red-400" aria-label="requis">*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      value={formData.name || ''}
                      onChange={handleChange}
                      placeholder="Votre Nom"
                      autoComplete="name"
                      aria-required="true"
                      aria-invalid={!!errors.name}
                      aria-describedby={errors.name ? 'error-name' : undefined}
                      className={inputClass('name')}
                    />
                    {errors.name && (
                      <p id="error-name" role="alert" className="text-[10px] text-red-400 font-mono mt-1">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-email" className="block text-[10px] font-mono text-teal-500/70 uppercase tracking-wider">
                      Email <span className="text-red-400" aria-label="requis">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      value={formData.email || ''}
                      onChange={handleChange}
                      placeholder="votre@email.com"
                      autoComplete="email"
                      aria-required="true"
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? 'error-email' : undefined}
                      className={inputClass('email')}
                    />
                    {errors.email && (
                      <p id="error-email" role="alert" className="text-[10px] text-red-400 font-mono mt-1">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                {/* Subject */}
                <div className="space-y-1.5">
                  <label htmlFor="contact-subject" className="block text-[10px] font-mono text-teal-500/70 uppercase tracking-wider">
                    Sujet <span className="text-red-400" aria-label="requis">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    name="subject"
                    value={formData.subject || ''}
                    onChange={handleChange}
                    placeholder="Opportunité de stage / Collaboration de projet"
                    aria-required="true"
                    aria-invalid={!!errors.subject}
                    aria-describedby={errors.subject ? 'error-subject' : undefined}
                    className={inputClass('subject')}
                  />
                  {errors.subject && (
                    <p id="error-subject" role="alert" className="text-[10px] text-red-400 font-mono mt-1">
                      {errors.subject}
                    </p>
                  )}
                </div>

                {/* Message */}
                <div className="space-y-1.5 grow flex flex-col">
                  <div className="flex justify-between items-end">
                    <label htmlFor="contact-message" className="block text-[10px] font-mono text-teal-500/70 uppercase tracking-wider">
                      Message <span className="text-red-400" aria-label="requis">*</span>
                    </label>
                    {/* Draft info */}
                    <span className="text-[9px] font-mono text-teal-500/40" aria-hidden="true">
                      (Brouillon auto-sauvegardé)
                    </span>
                  </div>
                  <textarea
                    id="contact-message"
                    name="message"
                    value={formData.message || ''}
                    onChange={handleChange}
                    placeholder="Parlez-moi de votre projet, du calendrier et de vos objectifs..."
                    aria-required="true"
                    aria-invalid={!!errors.message}
                    aria-describedby={errors.message ? 'error-message' : 'message-hint'}
                    className={`${inputClass('message')} grow min-h-30 resize-none`}
                  />
                  {errors.message ? (
                    <p id="error-message" role="alert" className="text-[10px] text-red-400 font-mono mt-1">
                      {errors.message}
                    </p>
                  ) : (
                    <p id="message-hint" className="text-[10px] font-mono text-gray-600">
                      Minimum 10 caractères
                    </p>
                  )}
                </div>
                
                {/* Cloudflare Turnstile */}
                <div className="pt-2">
                  <Turnstile
                    siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY || '1x00000000000000000000AA'}
                    onSuccess={(token) => {
                      setTurnstileToken(token);
                      if (errors.cfTurnstileResponse) {
                        setErrors(prev => ({ ...prev, cfTurnstileResponse: undefined }));
                      }
                    }}
                    onError={() => setErrors(prev => ({ ...prev, cfTurnstileResponse: 'Erreur Turnstile. Rechargez la page.' }))}
                    options={{ theme: 'dark', size: 'invisible' }}
                  />
                  {errors.cfTurnstileResponse && (
                    <p role="alert" className="text-[10px] text-red-400 font-mono mt-1">
                      {errors.cfTurnstileResponse}
                    </p>
                  )}
                </div>

                {/* Status messages */}
                <div
                  className="text-[10px] font-mono mt-2 mb-4 flex flex-col gap-1 min-h-4"
                  aria-live="polite"
                  aria-atomic="true"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-teal-500/40">// Chiffré & protégé</span>
                    
                    {errors.timeToFill && (
                      <span className="text-red-400 flex items-center gap-1 font-bold">
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        {errors.timeToFill}
                      </span>
                    )}

                    {status === 'success' && (
                      <span className="text-green-400 flex items-center gap-1 font-bold">
                        <CheckCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        Message sécurisé et transmis !
                      </span>
                    )}
                    {status === 'error' && (
                      <span className="text-red-400 flex items-center gap-1 font-bold">
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        Échec de la transmission. Réessayez.
                      </span>
                    )}
                  </div>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  aria-disabled={status === 'loading'}
                  className={`group flex items-center justify-center gap-2 w-max px-6 py-2.5 rounded-md transition-all duration-300 mt-auto border font-mono text-xs font-bold tracking-wider ${
                    status === 'loading'
                      ? 'bg-teal-500/20 border-teal-500/50 cursor-not-allowed text-teal-400'
                      : 'bg-teal-500/10 border-teal-500/30 hover:bg-teal-500/20 hover:border-teal-400 text-teal-400'
                  }`}
                >
                  {status === 'loading' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Play className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" aria-hidden="true" />
                  )}
                  {status === 'loading' ? 'TRANSMISSION...' : 'TRANSMETTRE LE MESSAGE'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* ── Footer ── */}
      <footer
        className="w-full mt-16 sm:mt-24 pt-8 border-t border-teal-500/10 flex flex-col items-center justify-center gap-5 text-center pb-24 xl:pb-8 relative z-10 backdrop-blur-sm"
        aria-label="Pied de page"
      >
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 text-lg font-bold font-mono">
          <CodeXml className="w-5 h-5 text-teal-400" aria-hidden="true" />
          <span className="text-teal-400">&lt;/&gt;</span>
          <span className="text-white">Ousmane Faye</span>
          <span className="text-gray-500">·</span>
          <span className="text-yellow-400">Ingénieur Full Stack</span>
        </div>

        {/* Availability badge */}
        <div
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-green-500/10 border border-green-500/20 text-xs font-mono text-green-400"
          aria-label="Statut : Disponible pour des opportunités de stage en 2026"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" aria-hidden="true" />
          Disponible pour des opportunités de stage · 2026
        </div>

        {/* Social links */}
        <nav aria-label="Liens des réseaux sociaux" className="flex items-center gap-4">
          <a
            href="https://github.com/ouzfeya7"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub — @ouzfeya7 (s'ouvre dans un nouvel onglet)"
            className="flex items-center gap-1.5 text-gray-500 hover:text-white transition-colors text-xs font-mono"
          >
            <GithubIcon className="w-4 h-4" />
            GitHub
          </a>
          <span className="text-gray-700" aria-hidden="true">·</span>
          <a
            href="https://linkedin.com/in/ousmane-faye-3b41192a9"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn — Ousmane Faye (s'ouvre dans un nouvel onglet)"
            className="flex items-center gap-1.5 text-gray-500 hover:text-blue-400 transition-colors text-xs font-mono"
          >
            <LinkedinIcon className="w-4 h-4" />
            LinkedIn
          </a>
          <span className="text-gray-700" aria-hidden="true">·</span>
          <a
            href="mailto:fayette0103@gmail.com"
            aria-label="Envoyer un email à fayette0103@gmail.com"
            className="flex items-center gap-1.5 text-gray-500 hover:text-teal-400 transition-colors text-xs font-mono"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            Email
          </a>
        </nav>

        {/* Built with */}
        <p className="font-mono text-xs text-gray-600 flex items-center justify-center gap-1.5 flex-wrap">
          <span>Conçu avec React, Three.js & Tailwind</span>
          <span>·</span>
          <span className="flex items-center gap-1 text-yellow-400/90"><Zap className="w-3.5 h-3.5 fill-current" /> Déployé sur Vercel</span>
        </p>

        {/* Copyright */}
        <p className="font-mono text-[10px] text-teal-500/40">
          &copy; 2026 Ousmane Faye. Tous droits réservés.
        </p>

        {/* Back to top */}
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Retour en haut de page"
          className="text-[10px] font-mono text-gray-600 hover:text-teal-400 transition-colors flex items-center gap-1 border border-white/5 px-3 py-1.5 rounded-full hover:border-teal-500/20"
        >
          ↑ Retour en haut
        </button>
      </footer>
    </section>
  );
}
