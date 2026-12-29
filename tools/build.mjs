import { build } from 'esbuild'
import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises'
await mkdir('dist', { recursive: true })
const html = await readFile('src/index.html', 'utf8'),
  css = await readFile('src/game.css', 'utf8')
const result = await build({
  entryPoints: ['src/game.js'],
  minify: true,
  bundle: true,
  loader: { '.mp3': 'binary', '.glb': 'binary' },
  write: false,
  format: 'iife',
  target: 'es2020',
  legalComments: 'inline',
})
const js = result.outputFiles[0].text
await writeFile('dist/game.js', js)
await writeFile('dist/game.css', css)
await writeFile('dist/index.html', html)
await copyFile('node_modules/three/LICENSE', 'dist/three-license.txt')
await writeFile(
  'Yanabi53.html',
  html.replace('</body>', '<!--\n' + (await readFile('node_modules/three/LICENSE','utf8')) + '-->\n</body>')
    .replace('<link rel="stylesheet" href="game.css">', () => '<style>' + css + '</style>')
    .replace(
      '<script src="game.js"></script>',
      () => '<script>' + js.replaceAll('</script', '<\\/script') + '</script>',
    ),
)
