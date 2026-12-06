/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Relative asset paths so the build works from any folder or host
  base: './',
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
