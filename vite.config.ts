import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// The hosted copy of this app runs inside the Instinct File viewer, which supplies
// the `@instinct/files` package (router shell + copy button). The public repo ships a
// small local stand-in so the app also runs on its own with `npm run dev`.
export default defineConfig({
  base: '/',
  plugins: [react()],
  resolve: {
    alias: {
      '@instinct/files': resolve(__dirname, 'src/shims/instinct-files.tsx'),
    },
  },
});
