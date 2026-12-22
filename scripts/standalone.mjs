import { readFileSync, writeFileSync } from 'node:fs'

const dist = new URL('../client/dist/', import.meta.url)
const read = name => readFileSync(new URL(name, dist), 'utf8')
const inline = (file, type) => 'data:' + type + ';base64,' + readFileSync(new URL(file, dist)).toString('base64')

const font = inline('inter.woff2', 'font/woff2')
const image = inline('flux.webp', 'image/webp')
const imageSm = inline('flux-sm.webp', 'image/webp')

const html = read('index.html')
  .replace(/<link rel="preload"[^>]+>\s*/g, '')
  .replace(/<link rel="manifest"[^>]+>\s*/g, '')
  .replace(/<link rel="icon" type="image\/png"[^>]+>\s*/g, '')
  .replace(/<link rel="apple-touch-icon"[^>]+>\s*/g, '')
  .replace(/<meta (?:property="og:image[^"]*"|name="twitter:image[^"]*")[^>]+>\s*/g, '')
  .replace('/mark.svg', inline('mark.svg', 'image/svg+xml'))
  .replace('</head>', () => '<!-- Inter font license\n' + read('inter-license.txt').replace(/--+/g, '—') + '\n-->\n</head>')
  .replace(/<link rel="stylesheet"[^>]*href="\/(assets\/[^"]+\.css)"[^>]*>/, (_, name) => '<style>' + read(name).replaceAll('/inter.woff2', font) + '</style>')
  .replace(/<script type="module"[^>]*src="\/(assets\/[^"]+\.js)"[^>]*><\/script>/, (_, name) =>
    '<script type="module">' +
    read(name)
      .replaceAll('/flux-sm.webp', imageSm)
      .replaceAll('/flux.webp', image)
      .replace(/<\/script/gi, '<\\/script') +
    '</script>')
  .replaceAll('/flux-sm.webp', imageSm)
  .replaceAll('/flux.webp', image)

if (!html.includes(font) || !html.includes(image) || html.includes('src="/assets/')) {
  throw Error('Failed to embed local assets')
}
writeFileSync(new URL('../Portfolio.html', import.meta.url), html)
console.log('Created standalone Portfolio.html')
