import { build } from 'esbuild'
import { readFileSync as read, writeFileSync } from 'node:fs'
const data = (p, type) => 'data:' + type + ';base64,' + read(p).toString('base64')
const font = (name, w) =>
  data(
    'node_modules/@fontsource/' + name + '/files/' + name + '-cyrillic-' + w + '-normal.woff2',
    'font/woff2',
  )
const js = (
  await build({ entryPoints: ['src/app/main.ts'], bundle: true, minify: true, write: false })
).outputFiles[0].text
writeFileSync(
  'Crown.html',
  read('src/app/menu.html', 'utf8')
    .replace(
      'ATLASCSS',
      read('styles/atlas.css', 'utf8') +
        read('styles/diplomacy.css', 'utf8') +
        read('styles/factions.css', 'utf8')
          .replace('THRONEART', data('assets/throne.png', 'image/png'))
          .replace('CITYIMAGE', data('assets/fancesca.png', 'image/png')),
    )
    .replace('ART', data('assets/valley.png', 'image/png'))
    .replace('TITLEFONT', font('cormorant-garamond', 600))
    .replace('BOOKFONT', font('alegreya', 400))
    .replace('GAMECODE', () => js),
)
