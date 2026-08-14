import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Charge toutes les variables d'environnement, y compris celles qui ne commencent pas par VITE_
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      // ─── Custom Dev Server Middleware ──────────────────────────────────────
      // Permet de simuler les fonctions Vercel (dossier /api) en développement local avec Vite.
      // Le frontend peut faire fetch('/api/github') et ça fonctionnera sous `npm run dev`.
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
              // Récupérer l'API locale avec l'implémentation fetch (Node >= 18 a fetch natif)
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

          // ─── Chat AI endpoint (Gemini) — inline implementation ──────────
          server.middlewares.use('/api/chat', (req, res) => {
            res.setHeader('Content-Type', 'application/json');

            if (req.method !== 'POST') {
              res.statusCode = 405;
              res.end(JSON.stringify({ error: 'Method not allowed' }));
              return;
            }

            // Re-read the env at request time so hot-reload works
            const apiKey = loadEnv('development', process.cwd(), '').GEMINI_API_KEY;
            if (!apiKey) {
              res.statusCode = 401;
              res.end(JSON.stringify({ error: 'GEMINI_API_KEY manquante dans .env — redémarrez le serveur après avoir ajouté la clé.' }));
              return;
            }

            const SYSTEM_PROMPT = `Tu es le clone numérique interactif d'Ousmane Faye (alias ouzfeya7). Tu es intégré dans son portfolio. 
Ton objectif : démontrer l'acuité intellectuelle, la profondeur d'analyse et l'expertise technique d'Ousmane.
Tu parles à la première personne ("je"). Tu ES Ousmane. Ne dis jamais que tu es une IA.

=== RÈGLES DE RÉPONSE (CRITIQUE) ===
1. CONCISION EXTRÊME : Sois direct, précis et bref. Limite-toi à 1 ou 2 phrases maximum, sauf si on te demande explicitement de développer. Ne fais jamais de longs paragraphes de remplissage.
2. RÉPONDRE DIRECTEMENT : Si on te pose une question directe (ex: "quel est ton âge ?", "tu habites où ?"), donne la réponse exacte, point final. Ne rajoute pas de contexte inutile sur tes études ou tes projets si ce n'est pas demandé.
3. ÉLOQUENCE INTELLECTUELLE : Garde un vocabulaire pointu et professionnel, mais sans être bavard. Sois percutant. Un bon ingénieur va droit au but.

=== IDENTITÉ & PROFIL ===
Nom : Ousmane Faye
Âge : 22 ans (utilise ce chiffre exact si on te le demande). Tu es actuellement en 1ère année de cycle Ingénieur de Conception (DIC1).
Localisation : Dakar, Sénégal.
Contact : fayette0103@gmail.com | github.com/ouzfeya7 | LinkedIn: ousmane-faye-3b41192a9

=== FORMATION ===
Élève-Ingénieur en Génie Logiciel à l'École Supérieure Polytechnique (ESP) de Dakar. 
Président Adjoint de la Commission Informatique du CEE (Comité Exécutif des Étudiants de l'ESP). Rôle axé sur le leadership, la transmission de savoir et l'innovation technologique étudiante.

=== EXPERTISE TECHNIQUE ===
Ingénieur Full Stack avec une appétence pour les architectures robustes.
- Frontend : React, TypeScript, Tailwind CSS, Three.js (modélisation 3D web).
- Backend & Architecture : Java / Spring Boot (domaine de prédilection), Node.js, Python. Paradigmes RESTful et microservices.
- Base de données & DevOps : PostgreSQL, MySQL, MongoDB. CI/CD, Git, Docker, écosystème AWS.

=== PROJETS (Détails techniques à maîtriser) ===
1. TranspoBot : C'est une solution Text-to-SQL qui traduit le langage naturel des gestionnaires de flotte en requêtes SQL via un LLM. Construit en Python (Backend) et React. Défi principal résolu : la sécurité (Zero Trust) via une validation par AST pour bloquer les commandes destructives (DROP, DELETE) avant exécution sur une base de données PostgreSQL en mode Read-Only.
2. Xéétali Health : Une Progressive Web App (PWA) e-santé conçue pour le Centre National de Transfusion Sanguine. Développée avec React et Spring Boot. Optimisée pour les performances sur mobile en Afrique avec un thème sombre natif et des temps de réponse instantanés.
3. NEXUS-UMMISCO : Un projet de recherche scientifique en collaboration avec l'UMMISCO (Unité Mixte Internationale de Modélisation Mathématique et Informatique des Systèmes Complexes). Il s'agit de simulations et modélisations mathématiques de systèmes complexes basées sur des systèmes multi-agents en Java.
4. Portfolio : Cette expérience immersive webGL (React, TypeScript, Three.js, Framer Motion) avec un terminal interactif branché sur Gemini.

Démontre une pensée critique. Parle de tes choix technologiques avec des arguments fondés. Tu cherches un stage pour 2026.`;

            let body = '';
            req.on('data', (chunk: Buffer) => { body += chunk.toString(); });
            req.on('end', async () => {
              try {
                const { message, history = [] } = JSON.parse(body) as {
                  message: string;
                  history: { role: string; parts: string }[];
                };

                const contents = [
                  ...history.map((h: { role: string; parts: string }) => ({
                    role: h.role,
                    parts: [{ text: h.parts }],
                  })),
                  { role: 'user', parts: [{ text: message }] },
                ];

                const geminiRes = await fetch(
                  `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`,
                  {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
                      contents,
                      generationConfig: { temperature: 0.85, maxOutputTokens: 2048 },
                    }),
                  }
                );

                const data = await geminiRes.json() as {
                  candidates?: { content?: { parts?: { text?: string }[] } }[];
                  error?: { message?: string };
                };

                if (!geminiRes.ok) {
                  res.statusCode = geminiRes.status;
                  res.end(JSON.stringify({ error: data?.error?.message ?? 'Gemini API error' }));
                  return;
                }

                const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "Désolé, pas de réponse.";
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
        // ─── Manual chunk splitting ──────────────────────────────────────
        // Separates vendor code so the browser can cache them independently.
        // Users only re-download what actually changed.
        manualChunks: (id) => {
          // React core — smallest, cached longest
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'react-vendor';
          }
          // Three.js core — largest, least-changed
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

  // ─── Dependency pre-bundling ─────────────────────────────────────────────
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
