import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/pokeChess/',
  plugins: [react()],
  build: {
    target: 'es2020',
    cssTarget: 'safari16',
    assetsInlineLimit: 100000,
  },
});
