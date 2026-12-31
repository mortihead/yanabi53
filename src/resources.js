// В автономной сборке хранятся строки base64, в сетевой только ссылки на части пакетов.
// Прямая сборка из исходников передаёт несжатые файлы как Uint8Array.
const downloads = new Map()

export async function resourceBytes(resource) {
  if (resource instanceof Uint8Array) return resource
  if (typeof resource === 'string') {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(resource)
    const raw = atob(resource)
    const bytes = new Uint8Array(raw.length)
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
    return bytes
  }
  const [url, offset, length, total] = resource
  if (!downloads.has(url)) {
    const pending = fetch(url)
      .then(async (response) => {
        if (!response.ok) throw Error(url + ' HTTP ' + response.status)
        const buffer = await response.arrayBuffer()
        if (buffer.byteLength !== total) throw Error('Неверный размер пакета ' + url)
        return buffer
      })
      .catch((error) => {
        downloads.delete(url)
        throw error
      })
    downloads.set(url, pending)
  }
  // decodeAudioData забирает буфер себе, поэтому выдаём только копию запрошенного фрагмента.
  const buffer = await downloads.get(url)
  return new Uint8Array(buffer.slice(offset, offset + length))
}
