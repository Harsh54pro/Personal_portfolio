import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// `base: './'` keeps every asset path relative, so the same build works for a
// user site (<username>.github.io) and a project site (<username>.github.io/<repo>/).
// The app has no client-side routes, so no server fallback is needed.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { outDir: 'dist', sourcemap: false },
  test: {
    environment: 'node',
    include: ['src/tests/**/*.test.ts'],
  },
});
