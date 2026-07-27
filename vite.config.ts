import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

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
});
