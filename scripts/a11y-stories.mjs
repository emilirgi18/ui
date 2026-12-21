/*
  The real-browser accessibility sweep (ADR-005): serves a built Storybook, opens every story in light
  and in dark in headless Chromium and runs the full axe rule set, colour contrast included.

    node scripts/a11y-stories.mjs storybook-static [--only <story-id-substring>]

  Chromium: $CHROME_PATH, else Playwright's own (npx playwright install chromium), else a system Chrome.
*/
import { createServer } from 'node:http'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { extname, join, normalize, resolve } from 'node:path'
import { chromium } from 'playwright-core'

const root = resolve(process.argv[2] ?? 'storybook-static')
const onlyAt = process.argv.indexOf('--only')
const only = onlyAt > 0 ? process.argv[onlyAt + 1] : undefined
if (!existsSync(join(root, 'index.json'))) {
  console.error(`a11y: no Storybook build at ${root} (run npm run build-storybook)`)
  process.exit(2)
}

const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
}
const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(
    /^(\.\.[/\\])+/,
    '',
  )
  let file = join(root, path)
  if (!file.startsWith(root)) return res.writeHead(403).end()
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
  if (!existsSync(file)) return res.writeHead(404).end()
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
  res.end(readFileSync(file))
})
await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
const base = `http://127.0.0.1:${server.address().port}`

function findChromium() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH
  const cache = join(homedir(), '.cache/ms-playwright')
  if (existsSync(cache)) {
    for (const dir of readdirSync(cache)
      .filter((d) => /^chromium-\d+$/.test(d))
      .sort()
      .reverse()) {
      for (const bin of [
        'chrome-linux64/chrome',
        'chrome-linux/chrome',
        'chrome-mac/Chromium.app/Contents/MacOS/Chromium',
      ]) {
        if (existsSync(join(cache, dir, bin))) return join(cache, dir, bin)
      }
    }
  }
  for (const p of ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'])
    if (existsSync(p)) return p
  return undefined
}
const executablePath = findChromium()
if (!executablePath) {
  console.error('a11y: no Chromium found; set CHROME_PATH or run npx playwright install chromium')
  process.exit(2)
}

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8')
const index = JSON.parse(readFileSync(join(root, 'index.json'), 'utf8'))
const stories = Object.values(index.entries).filter(
  (e) => e.type === 'story' && !(e.tags ?? []).includes('no-a11y') && (!only || e.id.includes(only)),
)

const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] })
const page = await browser.newPage({ viewport: { width: 1024, height: 768 } })
// Parts that fit themselves to their box (Toolbar's More menu, the long lists) answer a resize a frame
// or a task later, through a ResizeObserver and a React update; reflow is about the page once settled.
// One frame was not enough on CI's runners (the More menu read as sideways at 320px).
const settle = () =>
  page.evaluate(
    () =>
      new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 50)))),
  )
let failures = 0
for (const story of stories) {
  for (const theme of ['light', 'dark']) {
    await page.goto(`${base}/iframe.html?id=${story.id}&viewMode=story&globals=theme:${theme}`)
    await page
      .waitForFunction(() => document.querySelector('#storybook-root')?.childElementCount, null, {
        timeout: 15000,
      })
      .catch((error) => {
        throw new Error(`a11y: ${story.id} (${theme}) rendered nothing into #storybook-root`, {
          cause: error,
        })
      })
    await page.evaluate(() => document.fonts.ready)
    // let entrance animations end, so text is checked at its resting opacity (looping ones keep going).
    // Only time-based ones: a scroll-driven animation (the see-through header) finishes only when the
    // page scrolls, so waiting for it would never end; and never more than five seconds in all.
    await page.evaluate(() =>
      Promise.race([
        Promise.all(
          document
            .getAnimations()
            .filter(
              (a) =>
                a.timeline === document.timeline && a.effect?.getComputedTiming().iterations !== Infinity,
            )
            .map((a) => a.finished.catch(() => {})),
        ),
        new Promise((done) => setTimeout(done, 5000)),
      ]),
    )
    await page.addScriptTag({ content: axeSource })
    const violations = await page.evaluate(async () => {
      const options = {
        rules: {
          region: { enabled: false },
          'landmark-one-main': { enabled: false },
          'page-has-heading-one': { enabled: false },
        },
      }
      // Storybook's a11y addon may still be running its own axe pass on the story: wait for it
      let result
      for (let tries = 0; ; tries++) {
        try {
          result = await window.axe.run(document, options)
          break
        } catch (error) {
          if (tries >= 20 || !/already running/i.test(String(error))) throw error
          await new Promise((wait) => setTimeout(wait, 250))
        }
      }
      const found = result.violations.map((v) => ({
        id: v.id,
        help: v.help,
        nodes: v.nodes.map((n) => n.target.join(' ')),
      }))
      // not axe: a hidden element draws nothing. React Aria hides a closed panel with
      // hidden="until-found", which still paints its padding, border and ground (release QA, 2026-12-15)
      const drawn = [...document.querySelectorAll('#storybook-root [hidden]')].filter((el) => {
        const box = el.getBoundingClientRect()
        return box.width > 0 && box.height > 0
      })
      if (drawn.length)
        found.push({
          id: 'hidden-drawn',
          help: 'A hidden element still takes space and paints (padding, border or ground)',
          nodes: drawn.map((el) => el.getAttribute('data-slot') || el.tagName.toLowerCase()),
        })
      return found
    })
    // not axe: nothing runs past a 320px phone's edge (WCAG 1.4.10 reflow), checked once per story;
    // then text at 200%
    if (theme === 'light') {
      await page.setViewportSize({ width: 320, height: 640 })
      await settle()
      const past = await page.evaluate(
        () =>
          new Promise((done) =>
            requestAnimationFrame(() => {
              const page = document.documentElement
              if (page.scrollWidth <= page.clientWidth) return done([])
              const slots = new Set()
              for (const el of document.querySelectorAll('#storybook-root *')) {
                const box = el.getBoundingClientRect()
                if (box.width > 0 && box.right > innerWidth + 1)
                  slots.add(el.getAttribute('data-slot') || el.tagName.toLowerCase())
              }
              done([...slots].slice(0, 5))
            }),
          ),
      )
      if (past.length)
        violations.push({
          id: 'sideways-320',
          help: 'The page scrolls sideways at 320px',
          nodes: past,
        })
      // not axe: with text at 200% (WCAG 1.4.4), a 390px phone does not scroll sideways, and on a wide
      // screen no section's content runs past its box onto the next
      const large = await page.addStyleTag({ content: 'html { font-size: 200% !important }' })
      await page.setViewportSize({ width: 390, height: 844 })
      await settle()
      const wide = await page.evaluate(() => {
        const page = document.documentElement
        return page.scrollWidth > page.clientWidth
      })
      await page.setViewportSize({ width: 1440, height: 900 })
      await settle()
      const spilt = await page.evaluate(() =>
        [...document.querySelectorAll('.section, .closing')]
          .filter((box) => box.scrollHeight > box.clientHeight + 1)
          .map((box) => box.getAttribute('data-slot') || 'section'),
      )
      await large.evaluate((style) => style.remove())
      await page.setViewportSize({ width: 1024, height: 768 })
      if (wide)
        violations.push({
          id: 'sideways-text-200',
          help: 'With text at 200%, the page scrolls sideways at 390px',
          nodes: ['html'],
        })
      if (spilt.length)
        violations.push({
          id: 'spill-text-200',
          help: "With text at 200%, a section's content runs past its box at 1440px",
          nodes: spilt,
        })
    }
    if (violations.length) {
      failures += violations.length
      console.log(`FAIL ${story.id} (${theme})`)
      for (const v of violations)
        console.log(`  ${v.id}: ${v.help}\n    ${v.nodes.slice(0, 3).join('\n    ')}`)
    }
  }
}
await browser.close()
server.close()
console.log(`a11y: ${stories.length} stories × 2 themes, ${failures} violation(s)`)
process.exit(failures ? 1 : 0)
