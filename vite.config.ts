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
