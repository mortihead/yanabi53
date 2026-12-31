// Вариант Base85 без кавычек, обратной косой черты и угловых скобок для вставки в HTML.
// Первый символ задаёт число нулевых байтов в конце неполной четвёрки.
const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.-:+=^!/*?&_~()[]{}@%$#'

export function encode85(bytes) {
  const size = Math.ceil(bytes.length / 4)
  const output = new Uint8Array(1 + size * 5)
  output[0] = 48 + size * 4 - bytes.length
  for (let i = 0, j = 1; i < bytes.length; i += 4, j += 5) {
    let value = ((bytes[i] << 24) | (bytes[i + 1] << 16) | (bytes[i + 2] << 8) | bytes[i + 3]) >>> 0
    for (let k = 4; k >= 0; k--) {
      output[j + k] = alphabet.charCodeAt(value % 85)
      value = Math.floor(value / 85)
    }
  }
  return new TextDecoder().decode(output)
}

export function decode85(text) {
  const digits = new Uint8Array(128)
  for (let i = 0; i < alphabet.length; i++) digits[alphabet.charCodeAt(i)] = i
  const output = new Uint8Array(((text.length - 1) / 5) * 4 - Number(text[0]))
  for (let i = 1, j = 0; i < text.length; i += 5) {
    let value = 0
    for (let k = 0; k < 5; k++) value = value * 85 + digits[text.charCodeAt(i + k)]
    for (let k = 24; k >= 0 && j < output.length; k -= 8) output[j++] = value >>> k
  }
  return output
}
