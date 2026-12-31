import { resourceBytes } from './resources.js'
import { Texture, RepeatWrapping } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

// Изображения уже в GLB. Декодируем их в памяти, чтобы не делать запросы к blob: при строгой политике сервера.
export async function embedded(resource) {
  const model = await resourceBytes(resource)
  const loader = new GLTFLoader()
  loader.register((parser) => ({
    // Заменяем штатный обработчик WebP, иначе он первым перехватывает текстуру и запрашивает blob: URL.
    name: 'EXT_texture_webp',
    async loadTexture(index) {
      const def = parser.json.textures[index]
      const image = parser.json.images[def.extensions?.EXT_texture_webp?.source ?? def.source]
      const bytes = await parser.getDependency('bufferView', image.bufferView)
      const bitmap = await createImageBitmap(new Blob([bytes], { type: image.mimeType }), {
        colorSpaceConversion: 'none',
      })
      const texture = new Texture(bitmap)
      texture.flipY = false
      texture.wrapS = texture.wrapT = RepeatWrapping
      texture.needsUpdate = true
      return texture
    },
  }))
  // При прямой загрузке исходников (например, в проверке маршрута) GLB не сжат.
  if (model[0] !== 0x1f || model[1] !== 0x8b) return loader.parseAsync(model.buffer, '')
  const stream = new Blob([model]).stream().pipeThrough(new DecompressionStream('gzip'))
  return loader.parseAsync(await new Response(stream).arrayBuffer(), '')
}
