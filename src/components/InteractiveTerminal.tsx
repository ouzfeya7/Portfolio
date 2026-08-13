import { useState, useEffect, useRef } from 'react';
import { X, Terminal as TerminalIcon } from 'lucide-react';

interface InteractiveTerminalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function InteractiveTerminal({ isOpen, onClose }: InteractiveTerminalProps) {
  const [history, setHistory] = useState<{ type: 'input' | 'output' | 'error' | 'success' | 'warning'; text: string }[]>([
    { type: 'output', text: 'OS OUSMANE FAYE [Version 2.5.0]' },
    { type: 'output', text: '(c) 2026 Ousmane Faye. Tous droits réservés.' },
    { type: 'output', text: '' },
    { type: 'warning', text: 'SYSTÈME EN LIGNE. Tapez "help" ou "aide" pour voir les commandes disponibles.' },
  ]);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const handleCommand = (cmd: string) => {
    if (isProcessing) return;
    
    const newHistory = [...history, { type: 'input' as const, text: cmd }];
    setHistory(newHistory);
    setInput('');
    setIsProcessing(true);

    const c = cmd.toLowerCase().trim();

    setTimeout(() => {
      let responses: { type: 'output' | 'error' | 'success' | 'warning', text: string }[] = [];
      
      if (c === 'help' || c === 'aide') {
        responses = [
          { type: 'output', text: 'Commandes disponibles :' },
          { type: 'success', text: '  about      - Afficher le profil utilisateur' },
          { type: 'success', text: '  skills     - Lister les modules de compétences' },
          { type: 'success', text: '  projects   - Afficher les projets et applications' },
          { type: 'success', text: '  contact    - Initialiser le relais de transmission' },
          { type: 'warning', text: '  clear      - Effacer la sortie du terminal' },
          { type: 'error', text: '  exit       - Quitter la session' },
        ];
      } else if (c === 'about' || c === 'apropos' || c === 'à propos') {
        responses = [{ type: 'output', text: 'Ousmane Faye : Élève Ingénieur Informatique à l\'ESP Dakar. Spécialisé en Full Stack (React, Spring Boot) et Innovation Logicielle.' }];
      } else if (c === 'skills' || c === 'compétences' || c === 'competences') {
        responses = [
          { type: 'output', text: 'Chargement des modules...' },
          { type: 'success', text: '[OK] React, TypeScript, Tailwind CSS' },
          { type: 'success', text: '[OK] Java, Spring Boot, PHP, SQL' },
          { type: 'success', text: '[OK] Docker, CI/CD, Git/GitHub' }
        ];
      } else if (c === 'projects' || c === 'projets') {
        responses = [{ type: 'output', text: '6 dépôts actifs chargés (dont 3 privés). Systèmes clés : Portfolio, TranspoBot, EDConnekt. Faites défiler pour explorer l\'univers.' }];
      } else if (c === 'contact') {
        responses = [
          { type: 'output', text: 'Établissement de la connexion sécurisée...' },
          { type: 'success', text: 'Email : fayette0103@gmail.com' },
          { type: 'success', text: 'LinkedIn : ousmane-faye-3b41192a9' },
          { type: 'success', text: 'GitHub : @ouzfeya7' }
        ];
      } else if (c === 'clear' || c === 'effacer') {
        setHistory([]);
        setIsProcessing(false);
        return;
      } else if (c === 'exit' || c === 'quitter') {
        onClose();
        setIsProcessing(false);
        return;
      } else if (c === 'whoami' || c === 'qui suis-je') {
        responses = [{ type: 'warning', text: 'Utilisateur Invité - NIVEAU D\'ACCÈS 1' }];
      } else if (c === 'sudo') {
        responses = [{ type: 'error', text: 'Permission refusée : Cet incident sera signalé.' }];
      } else if (c === 'sudo make me a sandwich' || c === 'sudo fais moi un sandwich') {
        responses = [{ type: 'success', text: '🥪 Voici votre sandwich.' }];
      } else if (c === '') {
        responses = [];
      } else {
        responses = [{ type: 'error', text: `Commande introuvable : ${c}. Tapez "help" ou "aide" pour obtenir la liste des commandes.` }];
      }

      if (responses.length > 0) {
        setHistory(prev => [...prev, ...responses]);
      }
      setIsProcessing(false);
      
      setTimeout(() => {
        if (inputRef.current) inputRef.current.focus();
      }, 10);
    }, 400); // Fake processing delay
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleCommand(input);
  };

  if (!isOpen) return null;

  const getColor = (type: string) => {
    switch (type) {
      case 'input': return 'text-white';
      case 'error': return 'text-red-400';
      case 'success': return 'text-teal-400';
      case 'warning': return 'text-gold-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4 lg:p-12 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="w-full max-w-3xl bg-bg-main border border-teal-500/30 rounded-lg shadow-2xl overflow-hidden flex flex-col h-125" style={{ boxShadow: '0 0 50px rgba(0, 240, 255, 0.1)' }}>
        {/* Header */}
        <div className="bg-[#111] px-4 py-2 flex items-center justify-between border-b border-teal-500/20">
          <div className="flex items-center gap-2">
            <TerminalIcon className="w-4 h-4 text-teal-400" />
            <span className="text-xs font-mono text-teal-400/70">system_terminal.exe</span>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/5 rounded transition-colors text-gray-500 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div data-lenis-prevent="true" ref={scrollRef} className="flex-1 p-4 font-mono text-sm overflow-y-auto overscroll-contain touch-pan-y scrollbar-thin scrollbar-thumb-teal-500/20" onClick={() => inputRef.current?.focus()}>
          {history.map((item, i) => (
            <div key={i} className={`mb-1 ${getColor(item.type)}`}>
              {item.type === 'input' && <span className="text-teal-400 mr-2">➜</span>}
              <span style={{ whiteSpace: 'pre-wrap' }}>{item.text}</span>
            </div>
          ))}
          {isProcessing && (
            <div className="mb-1 text-gray-500 animate-pulse">Traitement en cours...</div>
          )}
          <form onSubmit={handleSubmit} className="flex items-center mt-2">
            <span className="text-teal-400 mr-2">➜</span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isProcessing}
              className="flex-1 bg-transparent border-none outline-none text-white font-mono"
              autoFocus
            />
          </form>
        </div>

        {/* Footer */}
        <div className="bg-[#111] px-4 py-1.5 border-t border-teal-500/20 flex justify-between items-center">
          <div className="text-[10px] text-gray-500 font-mono">
            STATUT : EN LIGNE | LOCALHOST:3000
          </div>
          <div className="text-[10px] text-teal-500/80 font-mono animate-pulse">
            SYSTÈME_ACTIF
          </div>
        </div>
      </div>
    </div>
  );
}
