import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

// the recipes import the package by name, as an app does; in the repo the names are the source (ADR-024)
const source = (path: string) => fileURLToPath(new URL(`./src/${path}`, import.meta.url))

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^@emilirgi\/ui\/site$/, replacement: source('site/index.ts') },
      { find: /^@emilirgi\/ui$/, replacement: source('index.ts') },
    ],
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'recipes/**/*.test.{ts,tsx}', 'test/**/*.test.{ts,mjs}'],
    css: false,
  },
})
