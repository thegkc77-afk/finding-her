import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// The public site ships from GitHub Pages at /finding-her/, so production builds need
// that base path. `npm run dev` stays at the server root.
// The `@instinct/files` import is aliased to a small local stand-in (src/shims) so the
// app runs on its own, without the hosted viewer it was originally previewed in.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/finding-her/' : '/',
  plugins: [react()],
  resolve: {
    alias: {
      '@instinct/files': resolve(__dirname, 'src/shims/instinct-files.tsx'),
    },
  },
}));
