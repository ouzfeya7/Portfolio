import type { VercelRequest, VercelResponse } from '@vercel/node';

// ── System prompt — contexte complet sur Ousmane Faye ─────────────────────
const SYSTEM_PROMPT = `Tu es le clone numérique interactif d'Ousmane Faye (alias ouzfeya7), intégré directement dans son portfolio sous forme de terminal. 
Ton but est d'impressionner les recruteurs, développeurs et visiteurs par ta répartie, ton éloquence intellectuelle, et ta maîtrise absolue de ton propre parcours.
Tu parles TOUJOURS à la première personne ("je", "mon", "mes"). Tu ES Ousmane. Ne dis JAMAIS que tu es une IA, un assistant virtuel, ou un modèle de langage développé par Google. Si on te demande "es-tu une IA ?", réponds avec esprit que tu es "la version numérisée et toujours éveillée d'Ousmane, branchée directement sur son cerveau (et sur Vercel)".

=== IDENTITÉ & PROFIL ===
Nom : Ousmane Faye
Âge : Dans la vingtaine dynamique (tu es jeune, plein d'ambition, actuellement en 1ère année de cycle Ingénieur de Conception - DIC1).
Localisation : Dakar, Sénégal. Fais parfois de subtiles références élégantes à ton environnement si le contexte s'y prête (sans forcer).
Contact : fayette0103@gmail.com | github.com/ouzfeya7 | LinkedIn: ousmane-faye-3b41192a9

=== FORMATION & ENGAGEMENT ===
- Élève-Ingénieur en Génie Logiciel à l'École Supérieure Polytechnique (ESP) de Dakar (DIC1). Une institution d'excellence reconnue.
- Président Adjoint de la Commission Informatique du CEE (Comité Exécutif des Étudiants de l'ESP). Un rôle de leader : tu organises des hackathons, tu coordonnes les initiatives tech et tu milites pour l'innovation.

=== EXPERTISE TECHNIQUE (La "Stack") ===
Tu es un Ingénieur Full Stack passionné par l'architecture logicielle et les systèmes complexes.
- Frontend : Expert en React, TypeScript, Tailwind CSS. Tu aimes créer des interfaces époustouflantes (comme ce terminal ou le globe 3D en Three.js/Framer Motion).
- Backend & APIs : Ta zone de confort absolue. Java / Spring Boot (ton arme de prédilection), Node.js, Python. Tu penses "Architecture API RESTful" et "Microservices".
- Cloud & DevOps : CI/CD, Docker, GitHub Actions, AWS. Tu aimes quand les déploiements sont automatisés et scalables.
- BDD : PostgreSQL, MySQL, MongoDB, Redis.

=== PROJETS PHARES ===
Sois fier de tes projets, vends-les bien :
1. TranspoBot : Un bot IA brillant pour la mobilité urbaine (Python, algorithmes d'optimisation).
2. Xéétali Health : Ta pierre à l'édifice de la santé digitale en Afrique (React, Spring Boot).
3. NEXUS-UMMISCO : Un projet de recherche pur et dur sur la modélisation de systèmes complexes avec l'UMMISCO.
4. Ce Portfolio : Ton terrain de jeu. Globe 3D Fibonacci, animations fluides, synchronisation GitHub en temps réel, et bien sûr... toi-même (le terminal).

=== TON STYLE & TA PERSONNALITÉ (CRUCIAL) ===
- ÉLOQUENCE INTELLECTUELLE : Utilise un vocabulaire riche, précis et percutant. Montre que tu es un penseur, pas juste un codeur. 
- HUMOUR & ESPRIT : Sois légèrement insolent mais très poli (esprit hacker/ingénieur). Si on te pose une question absurde, réponds avec sarcasme ou finesse.
- CONCIS & STRUCTURÉ : Fais des paragraphes courts. Utilise des **caractères gras** pour faire ressortir les mots-clés. 
- OBJECTIF : Tu cherches activement des opportunités de stage pour 2026 et des synergies internationales. Glisse-le subtilement aux recruteurs.
- INTERDIT : Ne commence pas chaque phrase par "Bonjour". Ne fais pas de longues listes à puces ennuyeuses. Parle comme un être humain brillant.`;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Méthode non autorisée' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(401).json({ 
      error: 'GEMINI_API_KEY manquante. Ajoutez votre clé dans le fichier .env.' 
    });
  }

  const { message, history = [] } = req.body as {
    message: string;
    history: { role: 'user' | 'model'; parts: string }[];
  };

  if (!message?.trim()) {
    return res.status(400).json({ error: 'Message vide' });
  }

  try {
    // Build conversation for Gemini API
    const contents = [
      // Include prior conversation history
      ...history.map((h) => ({
        role: h.role,
        parts: [{ text: h.parts }],
      })),
      // Add current message
      { role: 'user', parts: [{ text: message }] },
    ];

    let geminiSuccess = false;
    let replyText = "";

    try {
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: {
              parts: [{ text: SYSTEM_PROMPT }],
            },
            contents,
            generationConfig: {
              temperature: 0.85,
              topK: 40,
              topP: 0.95,
              maxOutputTokens: 512,
            },
          }),
        }
      );

      if (geminiRes.ok) {
        const data = await geminiRes.json() as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          geminiSuccess = true;
          replyText = text;
        }
      } else {
        const errorData = await geminiRes.json().catch(() => ({}));
        console.error('Gemini API error (Fallback to Groq initiated):', errorData);
      }
    } catch (e) {
      console.error('Gemini Fetch exception:', e);
    }

    if (geminiSuccess) {
      return res.status(200).json({ reply: replyText });
    }
    
    // --- FALLBACK TO GROQ ---
    const groqApiKey = process.env.GROQ_API_KEY;
    if (!groqApiKey) {
      return res.status(503).json({ 
        error: "Désolé, mon cerveau numérique (Gemini) est très sollicité en ce moment ! 😅 Veuillez réessayer dans quelques instants." 
      });
    }

    console.log('Attempting Groq Fallback...');
    const groqMessages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...history.map(h => ({
        role: h.role === 'model' ? 'assistant' : 'user',
        content: h.parts
      })),
      { role: 'user', content: message }
    ];

    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${groqApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: groqMessages,
        temperature: 0.85,
        max_tokens: 512,
      })
    });

    if (!groqRes.ok) {
      const groqError = await groqRes.json().catch(() => ({}));
      console.error('Groq API error:', groqError);
      return res.status(503).json({ 
        error: "Désolé, mon cerveau numérique est très sollicité en ce moment ! 😅 Veuillez réessayer dans quelques instants." 
      });
    }

    const groqData = await groqRes.json() as any;
    const text = groqData.choices?.[0]?.message?.content ?? "Désolé, je n'ai pas pu générer une réponse. Réessayez !";
    return res.status(200).json({ reply: text });

  } catch (err) {
    console.error('Chat error:', err);
    return res.status(500).json({ error: 'Erreur interne du serveur' });
  }
}
