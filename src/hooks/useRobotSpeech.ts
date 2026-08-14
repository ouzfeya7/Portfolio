import { useState, useCallback, useRef, useEffect } from 'react';

// Sci-fi responses
const RESPONSES = {
  GREETING: [
    "Salutations. Je suis Ousmane, votre assistant personnel.",
    "Bonjour. Ousmane est à votre écoute.",
    "Initialisation terminée. Que puis-je faire pour vous ?"
  ],
  MOVE: [
    "Déplacement en cours.",
    "Navigation activée. Je me mets en route.",
    "Trajectoire confirmée."
  ],
  JUMP: [
    "Propulseurs activés.",
    "Saut imminent.",
    "Décollage."
  ],
  DANCE: [
    "Analyse du rythme. Mode festif activé.",
    "Routine de célébration en cours.",
    "Mouvements non-essentiels activés."
  ],
  INSPECT: [
    "Scan de l'environnement en cours.",
    "Recherche d'anomalies.",
    "Capteurs visuels au maximum."
  ],
  STOP: [
    "Systèmes en pause. J'attends vos instructions.",
    "Arrêt immédiat des protocoles de mouvement.",
    "Immobile. Prêt à reprendre."
  ],
  STRETCH_ARMS: [
    "Déploiement des membres supérieurs.",
    "Bras tendus. Prêt pour l'interaction.",
    "Extension des bras confirmée."
  ],
  LIFT_LEG: [
    "Élévation de l'appendice inférieur gauche.",
    "Position d'équilibre activée.",
    "Jambe gauche levée."
  ],
  UNKNOWN: [
    "Commande non reconnue. Veuillez répéter.",
    "Je n'ai pas compris la directive.",
    "Erreur de syntaxe vocale."
  ]
};

export function useRobotSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
      
      const loadVoices = () => {
        const voices = synthRef.current?.getVoices() || [];
        // On cherche une voix française, idéalement masculine ou grave
        const frVoices = voices.filter(v => v.lang.startsWith('fr'));
        if (frVoices.length > 0) {
          // Si possible, on prend une voix spécifique (Google français, Thomas, etc.)
          voiceRef.current = frVoices.find(v => v.name.includes('Google') || v.name.includes('Thomas')) || frVoices[0];
        }
      };

      loadVoices();
      if (synthRef.current.onvoiceschanged !== undefined) {
        synthRef.current.onvoiceschanged = loadVoices;
      }
    }
  }, []);

  const speak = useCallback((intent: keyof typeof RESPONSES | string, customText?: string) => {
    if (!synthRef.current) return;

    // Arrêter l'ancienne phrase s'il y en a une
    synthRef.current.cancel();

    let textToSpeak = customText;
    if (!textToSpeak && RESPONSES[intent as keyof typeof RESPONSES]) {
      const options = RESPONSES[intent as keyof typeof RESPONSES];
      textToSpeak = options[Math.floor(Math.random() * options.length)];
    }

    if (!textToSpeak) return null;

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    if (voiceRef.current) utterance.voice = voiceRef.current;
    
    // Rendre la voix un peu "robotique" (pitch plus bas, vitesse modifiée)
    utterance.pitch = 0.6;
    utterance.rate = 1.05;
    utterance.volume = 0.8;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    synthRef.current.speak(utterance);
    
    return textToSpeak;
  }, []);

  return { speak, isSpeaking };
}
