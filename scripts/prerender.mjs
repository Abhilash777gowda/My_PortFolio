import { execFileSync } from 'node:child_process'
import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = new URL('..', import.meta.url)
const clientDir = fileURLToPath(new URL('client', root))
const ssrOutDir = fileURLToPath(new URL('client/dist-ssr', root))
const distHtmlUrl = new URL('client/dist/index.html', root)

execFileSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', [
  'vite',
  'build',
  '--ssr',
  'src/ssr.jsx',
  '--outDir',
  'dist-ssr',
  '--emptyOutDir',
], {
  cwd: clientDir,
  stdio: 'inherit',
  shell: process.platform === 'win32',
})

try {
  const ssrEntry = pathToFileURL(fileURLToPath(new URL('client/dist-ssr/ssr.js', root))).href
  const { render } = await import(ssrEntry)
  const markup = render()
  const html = readFileSync(distHtmlUrl, 'utf8')
  const marker = '<div id="root"></div>'
  if (!html.includes(marker)) throw new Error('Missing <div id="root"></div> in built index.html')
  writeFileSync(distHtmlUrl, html.replace(marker, `<div id="root">${markup}</div>`))
  console.log('Pre-rendered static HTML into client/dist/index.html')
} finally {
  rmSync(ssrOutDir, { recursive: true, force: true })
}
