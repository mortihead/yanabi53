import { Texture, RepeatWrapping } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

// Изображения уже в GLB. Декодируем их в памяти, чтобы не делать запросы к blob: при строгой политике сервера.
export function embedded(model) {
  const loader = new GLTFLoader()
  loader.register((parser) => ({
    name: 'EmbeddedImages',
    async loadTexture(index) {
      const image = parser.json.images[parser.json.textures[index].source]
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
  return loader.parseAsync(model.buffer, '')
}
