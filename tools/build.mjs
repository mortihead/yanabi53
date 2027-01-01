import { encode85, decode85 } from '../src/base85.js'
import { build } from 'esbuild'
import { gzip } from 'pako'
import { createHash } from 'node:crypto'
import { basename } from 'node:path'
import { mkdir, readFile, readdir, writeFile, copyFile, stat, rm } from 'node:fs/promises'

const html = await readFile('src/index.html', 'utf8'),
  css = await readFile('src/game.css', 'utf8')
const server = 'server-dist'
await rm('dist/assets', { recursive: true, force: true })
await mkdir('dist/assets', { recursive: true })
await mkdir(server, { recursive: true })

// Одна копия общих моделей на несколько остановок, дворов или подъездов.
const packages = {
  transport: [
    'vaz2110.glb',
    'vaz2107.glb',
    'granta.glb',
    'niva.glb',
    'volga.glb',
    'etalon.glb',
    'defender.glb',
    'gazelle.glb',
    'lanos.glb',
    'logan.glb',
    'man_in_suit.glb',
  ],
  crowds: ['nathan.glb', 'cool_man.glb', 'maxine.glb', 'modern_indian_woman.glb', 'woman.glb'],
  yards: ['cat_walk.glb', 'pigeon.glb', 'meow.mp3', 'coo.mp3'],
  neighbours: [
    'gopnik.glb',
    ...(await readdir('src/sounds'))
      .filter((name) => name.startsWith('gopnik-') && name.endsWith('.mp3'))
      .sort(),
  ],
  ambience: ['rain.mp3', 'thunder.mp3', 'liaz-idle.mp3', 'liaz-drive.mp3'],
}
// Встроенный gzip в разных версиях Node даёт разный размер архива.
// Фиксируем упаковщик для воспроизводимой сборки в пределах 8 МиБ.
const resources = new Map()
for (const [area, names] of Object.entries(packages)) {
  const buffers = await Promise.all(
    names.map(async (name) =>
      name.endsWith('.glb')
        ? Buffer.from(gzip(await readFile('src/models/' + name), { level: 9 }))
        : readFile('src/sounds/' + name),
    ),
  )
  const data = Buffer.concat(buffers)
  const hash = createHash('sha256').update(data).digest('hex').slice(0, 12)
  const url = 'assets/' + area + '-' + hash + '.bin'
  await writeFile('dist/' + url, data)
  let offset = 0
  names.forEach((name, i) => {
    const bytes = buffers[i]
    const inline = encode85(bytes)
    if (!bytes.equals(decode85(inline))) throw Error('Ошибка упаковки ' + name)
    resources.set(name, { web: [url, offset, bytes.length, data.length], inline })
    offset += bytes.length
  })
}

async function bundle(mode) {
  const result = await build({
    entryPoints: ['src/game.js'],
    minify: true,
    bundle: true,
    plugins: [
      {
        name: 'district-resources',
        setup(build) {
          build.onLoad({ filter: /\.(glb|mp3)$/ }, ({ path }) => {
            const resource = resources.get(basename(path))
            if (!resource) throw Error('Укажите пакет для ' + path)
            return { contents: 'export default ' + JSON.stringify(resource[mode]), loader: 'js' }
          })
        },
      },
    ],
    write: false,
    format: 'iife',
    target: 'es2020',
    legalComments: 'inline',
  })
  return result.outputFiles[0].text
}

const [web, js] = await Promise.all([bundle('web'), bundle('inline')])
for (const dir of ['dist', server]) {
  await writeFile(dir + '/game.js', dir === server ? js : web)
  await writeFile(dir + '/game.css', css)
  await writeFile(dir + '/index.html', html)
  await copyFile('node_modules/three/LICENSE', dir + '/three-license.txt')
}
await writeFile(
  'Yanabi53.html',
  html
    .replace('</body>', '<!--\n' + (await readFile('node_modules/three/LICENSE', 'utf8')) + '-->\n</body>')
    .replace('<link rel="stylesheet" href="game.css">', () => '<style>' + css + '</style>')
    .replace(
      '<script src="game.js"></script>',
      () => '<script>' + js.replaceAll('</script', '<\\/script') + '</script>',
    ),
)

// На сервере проверяется размер всего tar. GNU tar добавляет заголовки,
// два завершающих блока и выравнивает архив до 20 блоков по 512 байт.
const files = ['game.css', 'game.js', 'three-license.txt', 'index.html']
const sizes = await Promise.all(files.map((file) => stat(server + '/' + file)))
const blocks = sizes.reduce((n, file) => n + 1 + Math.ceil(file.size / 512), 2)
const archive = Math.ceil(blocks / 20) * 10240
const limit = 8 * 1024 * 1024
console.log('Архив для публикации около ' + archive + ' байт из ' + limit)
if (archive > limit) {
  throw Error('Архив превышает лимит второго сервера. Автономный файл собран.')
}
