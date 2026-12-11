// Copies the stylesheets into dist as written: the consumer's Tailwind compiles them (ADR-002).
import { copyFileSync, mkdirSync, readdirSync } from 'node:fs'

mkdirSync('dist', { recursive: true })
for (const file of readdirSync('src/styles')) {
  if (file.endsWith('.css')) copyFileSync(`src/styles/${file}`, `dist/${file}`)
}
