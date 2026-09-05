import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Send, Bot, User, Trash2, RefreshCw, Plus, MessageSquare, Menu } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface InteractiveTerminalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
}

const SYSTEM_WELCOME: Message = {
  id: 'welcome',
  role: 'system',
  content: `Bonjour ! 👋 Je suis l'assistant IA d'**Ousmane Faye**.\n\nPosez-moi n'importe quelle question sur son profil, ses compétences, ses projets ou sa disponibilité. Je suis là pour vous aider !`,
  timestamp: Date.now(),
};

// Typing indicator dots component
function TypingDots() {
  return (
    <div className="flex items-center gap-1 px-1">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-teal-400"
          animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
    </div>
  );
}

// Render markdown-lite (bold, newlines)
function MessageContent({ content }: { content: string }) {
  const parts = content.split(/(\*\*[^*]+\*\*)/g);
  return (
    <span>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={i} className="font-bold text-white">{part.slice(2, -2)}</strong>;
        }
        return part.split('\n').map((line, j, arr) => (
          <span key={`${i}-${j}`}>
            {line}
            {j < arr.length - 1 && <br />}
          </span>
        ));
      })}
    </span>
  );
}

export function InteractiveTerminal({ isOpen, onClose }: InteractiveTerminalProps) {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // For mobile
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Load sessions from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('ouzfeya_chat_sessions');
      if (saved) {
        const parsed = JSON.parse(saved) as ChatSession[];
        if (parsed && parsed.length > 0) {
          setSessions(parsed);
          setCurrentSessionId(parsed[0].id);
          return;
        }
      }
    } catch (e) {
      console.error("Erreur de chargement de l'historique", e);
    }
    // Default fallback if no history
    createNewSession();
  }, []);

  // Save to localStorage whenever sessions change
  useEffect(() => {
    if (sessions.length > 0) {
      localStorage.setItem('ouzfeya_chat_sessions', JSON.stringify(sessions));
    }
  }, [sessions]);

  // Current active session
  const currentSession = sessions.find(s => s.id === currentSessionId) || sessions[0];
  const messages = currentSession?.messages || [];

  const createNewSession = () => {
    const newSession: ChatSession = {
      id: `session-${Date.now()}`,
      title: 'Nouvelle discussion',
      messages: [SYSTEM_WELCOME],
      updatedAt: Date.now(),
    };
    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
    if (window.innerWidth < 640) setIsSidebarOpen(false);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const deleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions(prev => {
      const next = prev.filter(s => s.id !== id);
      if (next.length === 0) {
        // If last session deleted, create a new one
        const fresh: ChatSession = {
          id: `session-${Date.now()}`,
          title: 'Nouvelle discussion',
          messages: [SYSTEM_WELCOME],
          updatedAt: Date.now()
        };
        setCurrentSessionId(fresh.id);
        return [fresh];
      }
      if (currentSessionId === id) {
        setCurrentSessionId(next[0].id);
      }
      return next;
    });
  };

  const clearChat = () => {
    if (!currentSessionId) return;
    abortRef.current?.abort();
    
    setSessions(prev => prev.map(s => {
      if (s.id === currentSessionId) {
        return { ...s, messages: [SYSTEM_WELCOME], updatedAt: Date.now(), title: 'Nouvelle discussion' };
      }
      return s;
    }));
    
    setError(null);
    setIsLoading(false);
    inputRef.current?.focus();
  };

  // Auto scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  // Focus on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, currentSessionId]);

  // -- Gestion du clavier virtuel mobile (visualViewport API)
  // On track offsetTop ET height pour positionner le modal exactement
  // dans l'espace visible au-dessus du clavier (compatible iOS Safari)
  const [vpRect, setVpRect] = useState<{ top: number; height: number } | null>(null);
  useEffect(() => {
    if (!isOpen) return;
    const vv = window.visualViewport;
    if (!vv) return;
    const onResize = () => {
      setVpRect({ top: vv.offsetTop, height: vv.height });
    };
    // Init immediately
    onResize();
    vv.addEventListener('resize', onResize);
    vv.addEventListener('scroll', onResize);
    return () => {
      vv.removeEventListener('resize', onResize);
      vv.removeEventListener('scroll', onResize);
      setVpRect(null);
    };
  }, [isOpen]);

  const updateSessionMessages = (updater: (prev: Message[]) => Message[], newTitle?: string) => {
    setSessions(prevSessions => prevSessions.map(session => {
      if (session.id === currentSessionId) {
        const nextMsgs = updater(session.messages);
        return {
          ...session,
          messages: nextMsgs,
          title: newTitle || session.title,
          updatedAt: Date.now()
        };
      }
      return session;
    }).sort((a, b) => b.updatedAt - a.updatedAt)); // Keep recent at top
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || isLoading || !currentSessionId) return;

    // Special commands
    if (text.toLowerCase() === 'clear' || text.toLowerCase() === 'effacer') {
      setInput('');
      clearChat();
      return;
    }
    if (text.toLowerCase() === 'exit' || text.toLowerCase() === 'quitter') {
      setInput('');
      onClose();
      return;
    }

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };

    // Determine if we need to auto-name the session
    const isFirstUserMessage = messages.filter(m => m.role === 'user').length === 0;
    const newTitle = isFirstUserMessage ? (text.length > 25 ? text.substring(0, 25) + '...' : text) : undefined;

    updateSessionMessages(prev => [...prev, userMsg], newTitle);
    setInput('');
    setIsLoading(true);
    setError(null);

    // Build history for API
    const history = messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: m.content,
      }));

    try {
      const controller = new AbortController();
      abortRef.current = controller;

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history }),
        signal: controller.signal,
      });

      const data = await res.json() as { reply?: string; error?: string };

      if (!res.ok || data.error) {
        const errorMsg = (data.error || '').toLowerCase();
        
        if (res.status === 429 || errorMsg.includes('quota') || errorMsg.includes('rate limit') || errorMsg.includes('quota')) {
          setError("Ousmane est actuellement très sollicité ! Le quota de messages a été atteint. Merci de patienter un instant. ⏳");
        } else if (res.status === 503 || errorMsg.includes('high demand') || errorMsg.includes('overloaded') || errorMsg.includes('surcharg')) {
          setError("Mon cerveau numérique est en pleine réflexion... mais il est un peu débordé ! 😅 Veuillez réessayer dans quelques instants.");
        } else if (res.status === 401) {
          setError("Problème de configuration technique. Veuillez contacter Ousmane directement via fayette0103@gmail.com");
        } else {
          // Catch any remaining English errors and replace with generic French
          const isEnglishRaw = /\b(error|failed|bad request|not found|model|does not exist|access)\b/i.test(data.error ?? '');
          setError(isEnglishRaw
            ? 'Une erreur technique est survenue. Veuillez réessayer dans quelques instants.'
            : (data.error ?? 'Erreur de connexion. Veuillez réessayer.')
          );
        }
      } else {
        const aiMsg: Message = {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          content: data.reply ?? 'Désolé, pas de réponse.',
          timestamp: Date.now(),
        };
        updateSessionMessages(prev => [...prev, aiMsg]);
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name !== 'AbortError') {
        setError('Connexion interrompue. Vérifiez votre réseau.');
      }
    } finally {
      setIsLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (!isOpen) return null;

  // Calcul de la position et hauteur du modal dépendant du visual viewport
  // Sur iOS, quand le clavier s'ouvre: offsetTop > 0, height = espace visible
  const modalStyle: React.CSSProperties = vpRect
    ? {
        // Position fixée relative au visual viewport (au-dessus du clavier)
        position: 'fixed',
        top: vpRect.top,
        left: 0,
        right: 0,
        height: vpRect.height,
        zIndex: 200,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
      }
    : {};

  // Height of inner panel
  const modalHeight = vpRect
    ? `min(680px, ${vpRect.height}px)`
    : 'min(700px, 92dvh)';

  // Border radius: fully rounded on desktop, flat bottom on mobile
  const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 640;
  const panelRadius = (vpRect && !isDesktop) ? '14px 14px 0 0' : '16px';

  const modalContent = (
    <AnimatePresence>
      <motion.div
        key="terminal-overlay"
        className={vpRect ? '' : 'fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6'}
        style={{
          ...modalStyle,
          background: 'rgba(0,0,0,0.75)',
          backdropFilter: 'blur(6px)',
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      >
        <motion.div
          className="w-full sm:max-w-4xl flex flex-row relative overflow-hidden"
          style={{
            height: modalHeight,
            background: 'rgba(8, 8, 12, 0.97)',
            border: '1px solid rgba(0,240,255,0.2)',
            borderRadius: panelRadius,
            boxShadow: '0 0 80px rgba(0,240,255,0.08), 0 -4px 30px rgba(0,0,0,0.4)',
          }}
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.97 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* ── Sidebar (History) ── */}
          <div 
            className={`${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} sm:translate-x-0 absolute sm:relative z-20 h-full w-[260px] flex flex-col transition-transform duration-300 ease-out shrink-0`}
            style={{ 
              background: 'rgba(0,0,0,0.8)', 
              borderRight: '1px solid rgba(0,240,255,0.1)',
              backdropFilter: 'blur(10px)'
            }}
          >
            <div className="p-4 shrink-0 flex justify-between items-center">
              <button
                onClick={createNewSession}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm font-mono text-teal-400 hover:bg-teal-400/10 transition-colors"
                style={{ border: '1px solid rgba(0,240,255,0.2)' }}
              >
                <Plus className="w-4 h-4" />
                Nouveau chat
              </button>
              <button 
                className="sm:hidden ml-2 p-2 rounded-lg text-gray-400 hover:text-white"
                onClick={() => setIsSidebarOpen(false)}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-1 relative" style={{ scrollbarWidth: 'none' }}>
              {sessions.map(session => (
                <div
                  key={session.id}
                  onClick={() => {
                    setCurrentSessionId(session.id);
                    if (window.innerWidth < 640) setIsSidebarOpen(false);
                  }}
                  className={`group flex items-center justify-between px-3 py-3 rounded-lg cursor-pointer transition-all ${currentSessionId === session.id ? 'bg-teal-500/10 text-teal-300' : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'}`}
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <MessageSquare className="w-4 h-4 shrink-0 opacity-70" />
                    <span className="text-xs font-mono truncate">{session.title}</span>
                  </div>
                  <button 
                    onClick={(e) => deleteSession(session.id, e)}
                    className="opacity-0 group-hover:opacity-100 hover:text-red-400 transition-opacity"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* ── Main Chat Area ── */}
          <div className="flex-1 flex flex-col min-w-0 bg-[rgba(8,8,12,0.97)] relative z-10">
            {/* Header */}
            <div
              className="flex items-center justify-between px-4 py-3 shrink-0"
              style={{ borderBottom: '1px solid rgba(0,240,255,0.1)', background: 'rgba(0,0,0,0.4)' }}
            >
              <div className="flex items-center gap-2.5">
                <button 
                  className="sm:hidden p-1.5 -ml-1.5 rounded-lg text-gray-400 hover:text-white"
                  onClick={() => setIsSidebarOpen(true)}
                >
                  <Menu className="w-5 h-5" />
                </button>
                <div className="relative">
                  <Bot className="w-5 h-5 text-teal-400" />
                  <span
                    className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-teal-400 border border-black"
                    style={{ boxShadow: '0 0 6px #00f0ff' }}
                  />
                </div>
                <div>
                  <span className="text-sm font-mono font-bold text-white">Assistant IA</span>
                  <p className="text-[10px] font-mono text-teal-400/60">Propulsé par Gemini · {isLoading ? 'Frappe en cours...' : 'En ligne'}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={clearChat}
                  className="p-1.5 rounded-lg text-gray-500 hover:text-teal-400 hover:bg-teal-500/10 transition-all"
                  title="Effacer ce chat"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                  title="Fermer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              data-lenis-prevent="true"
              className="flex-1 overflow-y-auto px-4 py-4 space-y-4 overscroll-contain touch-pan-y relative"
              style={{ position: 'relative', scrollbarWidth: 'thin', scrollbarColor: 'rgba(0,240,255,0.2) transparent' }}
            >
              <AnimatePresence initial={false}>
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                  >
                    {/* Avatar */}
                    <div
                      className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center mt-0.5"
                      style={{
                        background: msg.role === 'user'
                          ? 'rgba(249,115,22,0.15)'
                          : msg.role === 'system'
                          ? 'rgba(0,240,255,0.1)'
                          : 'rgba(0,240,255,0.12)',
                        border: `1px solid ${msg.role === 'user' ? 'rgba(249,115,22,0.3)' : 'rgba(0,240,255,0.25)'}`,
                      }}
                    >
                      {msg.role === 'user'
                        ? <User className="w-3.5 h-3.5 text-orange-400" />
                        : <Bot className="w-3.5 h-3.5 text-teal-400" />
                      }
                    </div>

                    {/* Bubble */}
                    <div
                      className="max-w-[82%] sm:max-w-[75%] px-4 py-2.5 rounded-2xl text-sm font-mono leading-relaxed"
                      style={{
                        background: msg.role === 'user'
                          ? 'rgba(249,115,22,0.12)'
                          : 'rgba(255,255,255,0.04)',
                        border: `1px solid ${msg.role === 'user' ? 'rgba(249,115,22,0.2)' : 'rgba(255,255,255,0.06)'}`,
                        color: msg.role === 'user' ? '#fed7aa' : '#d1d5db',
                        borderRadius: msg.role === 'user'
                          ? '18px 4px 18px 18px'
                          : '4px 18px 18px 18px',
                      }}
                    >
                      <MessageContent content={msg.content} />
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Typing indicator */}
              <AnimatePresence>
                {isLoading && (
                  <motion.div
                    key="typing"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-3"
                  >
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                      style={{ background: 'rgba(0,240,255,0.12)', border: '1px solid rgba(0,240,255,0.25)' }}
                    >
                      <Bot className="w-3.5 h-3.5 text-teal-400" />
                    </div>
                    <div
                      className="px-4 py-3 rounded-2xl"
                      style={{
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,255,255,0.06)',
                        borderRadius: '4px 18px 18px 18px',
                      }}
                    >
                      <TypingDots />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Error */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    key="error"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-mono text-red-400 mx-4"
                    style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}
                  >
                    <span>{error}</span>
                    <button onClick={() => setError(null)} className="ml-auto hover:text-red-300 transition-colors">
                      <RefreshCw className="w-3 h-3" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Input area */}
            <div
              className="px-4 py-3 shrink-0"
              style={{ borderTop: '1px solid rgba(0,240,255,0.08)' }}
            >
              <div
                className="flex items-end gap-2 rounded-xl px-3 py-2"
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(0,240,255,0.15)',
                  transition: 'border-color 0.2s',
                }}
              >
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Posez votre question... (Entrée pour envoyer)"
                  disabled={isLoading}
                  rows={1}
                  className="flex-1 bg-transparent border-none outline-none text-white font-mono text-sm resize-none leading-relaxed"
                  style={{
                    maxHeight: '120px',
                    scrollbarWidth: 'none',
                    color: '#f3f4f6',
                  }}
                  onInput={(e) => {
                    const t = e.currentTarget;
                    t.style.height = 'auto';
                    t.style.height = `${Math.min(t.scrollHeight, 120)}px`;
                  }}
                />
                <button
                  onClick={sendMessage}
                  disabled={!input.trim() || isLoading}
                  className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200"
                  style={{
                    background: input.trim() && !isLoading ? 'rgba(0,240,255,0.15)' : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${input.trim() && !isLoading ? 'rgba(0,240,255,0.4)' : 'rgba(255,255,255,0.06)'}`,
                    color: input.trim() && !isLoading ? '#00f0ff' : '#4b5563',
                  }}
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-center text-[10px] font-mono text-gray-600 mt-2">
                Entrée pour envoyer · Shift+Entrée pour ligne
              </p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}

