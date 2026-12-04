import path from 'path';
import {readFileSync,writeFileSync} from 'node:fs';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

import { generateOfflineWorker } from './scripts/offline-build.mjs';

import runtimeErrorOverlay from '@replit/vite-plugin-runtime-error-modal';

const rawPort = process.env.PORT || '5173';

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const basePath = process.env.BASE_PATH || '/';
const publishing = process.env.VERCEL_ENV === 'production';

export default defineConfig({
  base: basePath,
  define: { __LOK_PRODUCTION_RELEASE__: JSON.stringify(publishing) },
  plugins: [
    react(),
    tailwindcss(),
    runtimeErrorOverlay(),
    { name: "lok-offline-shell", apply: "build", async closeBundle() {
      const directory=path.resolve(import.meta.dirname,"dist/public");
      if(publishing){
        const {publicationManifest}=await import('./src/lib/release-publication.ts');
        const file=path.join(directory,'lok-updater.json');
        writeFileSync(file,JSON.stringify(publicationManifest(JSON.parse(readFileSync(file,'utf8')),true),null,2)+'\n');
      }
      generateOfflineWorker(directory);
    } },
    ...(process.env.NODE_ENV !== 'production' && process.env.REPL_ID !== undefined
      ? [
          await import('@replit/vite-plugin-cartographer').then((m) =>
            m.cartographer({
              root: path.resolve(import.meta.dirname, '..'),
            }),
          ),
          await import('@replit/vite-plugin-dev-banner').then((m) => m.devBanner()),
        ]
      : []),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
      '@assets': path.resolve(import.meta.dirname, '..', '..', 'attached_assets'),
    },
    dedupe: ['react', 'react-dom'],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, 'dist/public'),
    emptyOutDir: true,
    manifest: true,
  },
  optimizeDeps: {
    // vosk-browser is an optional offline fallback that may not be installed.
    // Excluding it prevents Vite from failing during dep pre-bundling when
    // the package is absent; the dynamic import in vosk-provider.ts will
    // throw at runtime and the engine manager will fall back to Web Speech.
    exclude: ['vosk-browser'],
  },
  server: {
    port,
    strictPort: true,
    host: '0.0.0.0',
    allowedHosts: true,
    fs: {
      strict: true,
    },
  },
  preview: {
    port,
    host: '0.0.0.0',
    allowedHosts: true,
  },
});
