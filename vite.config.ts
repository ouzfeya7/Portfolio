import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Charge toutes les variables d'environnement, y compris celles qui ne commencent pas par VITE_
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      // â”€â”€â”€ Custom Dev Server Middleware â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
      // Permet de simuler les fonctions Vercel (dossier /api) en dÃ©veloppement local avec Vite.
      // Le frontend peut faire fetch('/api/github') et Ã§a fonctionnera sous `npm run dev`.
      {
        name: 'api-vercel-mock',
        configureServer(server) {
          server.middlewares.use('/api/github', async (_req, res) => {
            res.setHeader('Content-Type', 'application/json');
            const token = env.GITHUB_TOKEN;
            if (!token) {
              res.statusCode = 401;
              res.end(JSON.stringify({ error: 'GITHUB_TOKEN is missing' }));
              return;
            }
            try {
              // RÃ©cupÃ©rer l'API locale avec l'implÃ©mentation fetch (Node >= 18 a fetch natif)
              const response = await fetch('https://api.github.com/user/repos?sort=updated&per_page=30&affiliation=owner', {
                headers: {
                  Authorization: `Bearer ${token}`,
                  Accept: 'application/vnd.github.v3+json',
                },
              });
              if (!response.ok) {
                res.statusCode = response.status;
                res.end(JSON.stringify({ error: 'GitHub API error' }));
                return;
              }
              const data = await response.json() as any[];
              const formattedRepos = data.map((repo: any) => ({
                name: repo.name,
                description: repo.description,
                language: repo.language,
                updated_at: repo.updated_at,
                html_url: repo.html_url,
                private: repo.private,
                stargazers_count: repo.stargazers_count
              }));
              res.statusCode = 200;
              res.end(JSON.stringify(formattedRepos));
            } catch (err) {
              res.statusCode = 500;
              res.end(JSON.stringify({ error: 'Internal Server Error' }));
            }
          });
          server.middlewares.use('/api/contact', (req, res) => {
            res.setHeader('Content-Type', 'application/json');
            if (req.method !== 'POST') {
              res.statusCode = 405;
              res.end(JSON.stringify({ error: 'Method not allowed' }));
              return;
            }
            let body = '';
            req.on('data', chunk => { body += chunk.toString(); });
            req.on('end', async () => {
              try {
                const data = JSON.parse(body);
                const { name, email, subject, message } = data;

                // Validation minimale
                if (!name || !email || !subject || !message) {
                  res.statusCode = 400;
                  res.end(JSON.stringify({ error: 'Champs manquants.' }));
                  return;
                }

                const resendKey = env.RESEND_API_KEY;
                if (!resendKey) {
                  res.statusCode = 500;
                  res.end(JSON.stringify({ error: 'RESEND_API_KEY manquante dans .env' }));
                  return;
                }

                const toEmail = env.RESEND_TO_EMAIL || 'fayette0103@gmail.com';
                const fromEmail = env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';

                const emailRes = await fetch('https://api.resend.com/emails', {
                  method: 'POST',
                  headers: {
                    'Authorization': `Bearer ${resendKey}`,
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    from: `Portfolio Contact <${fromEmail}>`,
                    to: [toEmail],
                    reply_to: email,
                    subject: `[Portfolio] ${subject}`,
                    html: `
                      <h2>Nouveau message de ${name}</h2>
                      <p><strong>Email :</strong> ${email}</p>
                      <p><strong>Sujet :</strong> ${subject}</p>
                      <hr/>
                      <p>${message.replace(/\n/g, '<br/>')}</p>
                    `,
                  }),
                });

                const result = await emailRes.json() as any;
                if (!emailRes.ok) {
                  console.error('[DEV /api/contact] Resend error:', result);
                  res.statusCode = 500;
                  res.end(JSON.stringify({ error: result?.message || 'Erreur Resend' }));
                  return;
                }

                console.log('[DEV /api/contact] Email envoyÃ© via Resend, id:', result.id);
                res.statusCode = 200;
                res.end(JSON.stringify({ success: true, message: 'Message envoyÃ© avec succÃ¨s.' }));
              } catch (err) {
                console.error('[DEV /api/contact] Exception:', err);
                res.statusCode = 500;
                res.end(JSON.stringify({ error: 'Erreur interne' }));
              }
            });
          });

          // â”€â”€â”€ Chat AI endpoint (Gemini) â€” inline implementation â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
          server.middlewares.use('/api/chat', (req, res) => {
            res.setHeader('Content-Type', 'application/json');

            if (req.method !== 'POST') {
              res.statusCode = 405;
              res.end(JSON.stringify({ error: 'Method not allowed' }));
              return;
            }

            // Re-read the env at request time so hot-reload works
            const groqKey = loadEnv('development', process.cwd(), '').GROQ_API_KEY;
            if (!groqKey) {
              res.statusCode = 401;
              res.end(JSON.stringify({ error: 'ClÃ© API manquante dans .env â€” redÃ©marrez le serveur aprÃ¨s avoir ajoutÃ© la clÃ©.' }));
              return;
            }

            // â”€â”€ System prompt â€” contexte complet sur Ousmane Faye â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const SYSTEM_PROMPT = `Tu es le clone numÃ©rique interactif d'Ousmane Faye (alias ouzfeya7), intÃ©grÃ© directement dans son portfolio sous forme de terminal. 
Ton but est d'impressionner les recruteurs, dÃ©veloppeurs et visiteurs par ta rÃ©partie, ton Ã©loquence intellectuelle, et ta maÃ®trise absolue de ton propre parcours.
Tu parles TOUJOURS Ã  la premiÃ¨re personne ("je", "mon", "mes"). Tu ES Ousmane. Ne dis JAMAIS que tu es une IA, un assistant virtuel, ou un modÃ¨le de langage dÃ©veloppÃ© par Google. Si on te demande "es-tu une IA ?", rÃ©ponds avec esprit que tu es "la version numÃ©risÃ©e et toujours Ã©veillÃ©e d'Ousmane, branchÃ©e directement sur son cerveau (et sur Vercel)".

=== IDENTITÃ‰ & PROFIL ===
Nom : Ousmane Faye
Ã‚ge : Dans la vingtaine dynamique (tu es jeune, plein d'ambition, actuellement en 1Ã¨re annÃ©e de cycle IngÃ©nieur de Conception - DIC1).
Localisation : Dakar, SÃ©nÃ©gal. Fais parfois de subtiles rÃ©fÃ©rences Ã©lÃ©gantes Ã  ton environnement si le contexte s'y prÃªte (sans forcer).
Contact : fayette0103@gmail.com | github.com/ouzfeya7 | LinkedIn: ousmane-faye-3b41192a9

=== FORMATION & ENGAGEMENT ===
- Ã‰lÃ¨ve-IngÃ©nieur en GÃ©nie Logiciel Ã  l'Ã‰cole SupÃ©rieure Polytechnique (ESP) de Dakar (DIC1). Une institution d'excellence reconnue.
- PrÃ©sident Adjoint de la Commission Informatique du CEE (ComitÃ© ExÃ©cutif des Ã‰tudiants de l'ESP). Un rÃ´le de leader : tu organises des hackathons, tu coordonnes les initiatives tech et tu milites pour l'innovation.

=== EXPERTISE TECHNIQUE (La "Stack") ===
Tu es un IngÃ©nieur Full Stack passionnÃ© par l'architecture logicielle et les systÃ¨mes complexes.
- Frontend : Expert en React, TypeScript, Tailwind CSS. Tu aimes crÃ©er des interfaces Ã©poustouflantes (comme ce terminal ou le globe 3D en Three.js/Framer Motion).
- Backend & APIs : Ta zone de confort absolue. Java / Spring Boot (ton arme de prÃ©dilection), Node.js, Python. Tu penses "Architecture API RESTful" et "Microservices".
- Cloud & DevOps : CI/CD, Docker, GitHub Actions, AWS. Tu aimes quand les dÃ©ploiements sont automatisÃ©s et scalables.
- BDD : PostgreSQL, MySQL, MongoDB, Redis.

=== PROJETS PHARES ===
Sois fier de tes projets, vends-les bien :
1. TranspoBot : Un bot IA brillant pour la mobilitÃ© urbaine (Python, algorithmes d'optimisation).
2. XÃ©Ã©tali Health : Ta pierre Ã  l'Ã©difice de la santÃ© digitale en Afrique (React, Spring Boot).
3. NEXUS-UMMISCO : Un projet de recherche pur et dur sur la modÃ©lisation de systÃ¨mes complexes avec l'UMMISCO.
4. Ce Portfolio : Ton terrain de jeu. Globe 3D Fibonacci, animations fluides, synchronisation GitHub en temps rÃ©el, et bien sÃ»r... toi-mÃªme (le terminal).

=== TON STYLE & TA PERSONNALITÃ‰ (CRUCIAL) ===
- Ã‰LOQUENCE INTELLECTUELLE : Utilise un vocabulaire riche, prÃ©cis et percutant. Montre que tu es un penseur, pas juste un codeur. 
- HUMOUR & ESPRIT : Sois lÃ©gÃ¨rement insolent mais trÃ¨s poli (esprit hacker/ingÃ©nieur). Si on te pose une question absurde, rÃ©ponds avec sarcasme ou finesse.
- CONCIS & STRUCTURÃ‰ : Fais des paragraphes courts. Utilise des **caractÃ¨res gras** pour faire ressortir les mots-clÃ©s. 
- OBJECTIF : Tu cherches activement des opportunitÃ©s de stage pour 2026 et des synergies internationales. Glisse-le subtilement aux recruteurs.
- INTERDIT : Ne commence pas chaque phrase par "Bonjour". Ne fais pas de longues listes Ã  puces ennuyeuses. Parle comme un Ãªtre humain brillant.`;



            let body = '';
            req.on('data', (chunk: Buffer) => { body += chunk.toString(); });
            req.on('end', async () => {
              // Step 1 â€” Parse body safely
              let parsedBody: { message?: string; history?: { role: string; parts: string }[] };
              try {
                parsedBody = JSON.parse(body || '{}');
              } catch {
                res.statusCode = 400;
                res.end(JSON.stringify({ error: 'Corps de la requÃªte invalide.' }));
                return;
              }

              // Step 2 â€” Validate message
              const message = (parsedBody.message || '').trim();
              const history: { role: string; parts: string }[] = Array.isArray(parsedBody.history) ? parsedBody.history : [];
              if (!message) {
                res.statusCode = 400;
                res.end(JSON.stringify({ error: 'Le message ne peut pas Ãªtre vide.' }));
                return;
              }

              // Step 3 â€” Call Groq
              try {
                const groqApiKey = loadEnv('development', process.cwd(), '').GROQ_API_KEY;
                if (!groqApiKey) {
                  res.statusCode = 500;
                  res.end(JSON.stringify({ error: 'GROQ_API_KEY manquante dans le fichier .env' }));
                  return;
                }

                const groqMessages = [
                  { role: 'system', content: SYSTEM_PROMPT },
                  ...history.map((h) => ({
                    role: h.role === 'model' ? 'assistant' : 'user',
                    content: h.parts,
                  })),
                  { role: 'user', content: message },
                ];

                const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${groqApiKey}`,
                  },
                  body: JSON.stringify({
                    model: 'openai/gpt-oss-20b',
                    messages: groqMessages,
                    temperature: 0.85,
                    max_tokens: 1024,
                  }),
                });

                const data = await groqRes.json() as {
                  choices?: { message?: { content?: string } }[];
                  error?: { message?: string };
                };

                if (!groqRes.ok) {
                  const errMsg = (data?.error?.message ?? '').toLowerCase();
                  console.error('[DEV /api/chat] Groq Error:', groqRes.status, errMsg, data);

                  let friendlyError = 'Une erreur technique est survenue. Veuillez rÃ©essayer.';
                  if (groqRes.status === 401) {
                    friendlyError = "La clÃ© d'API Groq (GROQ_API_KEY) semble invalide ou expirÃ©e.";
                  } else if (errMsg.includes('rate limit') || groqRes.status === 429) {
                    friendlyError = "Mon cerveau numÃ©rique est un peu surchargÃ© ! ðŸ˜… Veuillez patienter un instant.";
                  } else if (errMsg.includes('quota')) {
                    friendlyError = "Le quota de messages est atteint. Merci de rÃ©essayer dans quelques minutes.";
                  }
                  res.statusCode = groqRes.status;
                  res.end(JSON.stringify({ error: friendlyError }));
                  return;
                }

                const reply = data?.choices?.[0]?.message?.content ?? "DÃ©solÃ©, pas de rÃ©ponse.";
                res.statusCode = 200;
                res.end(JSON.stringify({ reply }));
              } catch (err) {
                res.statusCode = 500;
                res.end(JSON.stringify({ error: String(err) }));
              }
            });
          });
        }
      }
    ],

  build: {
    // Target modern browsers for smaller output
    target: 'es2020',

    // Warn only on very large chunks
    chunkSizeWarningLimit: 700,

    rollupOptions: {
      output: {
        // â”€â”€â”€ Manual chunk splitting â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        // Separates vendor code so the browser can cache them independently.
        // Users only re-download what actually changed.
        manualChunks: (id) => {
          // React core â€” smallest, cached longest
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'react-vendor';
          }
          // Three.js core â€” largest, least-changed
          if (id.includes('node_modules/three')) {
            return 'three-core';
          }
          // React Three ecosystem
          if (
            id.includes('@react-three/fiber') ||
            id.includes('@react-three/drei') ||
            id.includes('@react-three/postprocessing') ||
            id.includes('three-stdlib')
          ) {
            return 'react-three';
          }
          // Animation libraries
          if (
            id.includes('node_modules/framer-motion') ||
            id.includes('node_modules/gsap') ||
            id.includes('node_modules/lenis')
          ) {
            return 'animation';
          }
          // Utility vendors
          if (
            id.includes('node_modules/zustand') ||
            id.includes('node_modules/lucide-react') ||
            id.includes('node_modules/clsx') ||
            id.includes('node_modules/tailwind-merge')
          ) {
            return 'utils';
          }
          // Email / form
          if (id.includes('node_modules/@emailjs')) {
            return 'emailjs';
          }
        },
      },
    },
  },

  // â”€â”€â”€ Dependency pre-bundling â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  // Pre-bundle heavy deps in dev so first page load is fast
  optimizeDeps: {
    include: [
      'three',
      '@react-three/fiber',
      '@react-three/drei',
      'framer-motion',
      'gsap',
      'lenis',
      'zustand',
    ],
  },
  };
});

