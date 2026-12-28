import meow from './sounds/meow.mp3'
import coo from './sounds/coo.mp3'

let ctx,
  master,
  noise,
  nextBird = 0,
  voices
const active = new Set()

export function toggle(enabled) {
  if (!ctx) {
    ctx = new AudioContext()
    // Декодируем встроенные записи только при первом включении звука.
    Promise.all([meow, coo].map((bytes) => ctx.decodeAudioData(bytes.buffer)))
      .then(([cat, pigeon]) => {
        voices = { cat, pigeon }
      })
      .catch((error) => console.warn('Не удалось загрузить голоса животных', error))
    nextBird = ctx.currentTime + 3
    master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)
    noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const breeze = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain()
    filter.frequency.value = 550
    gain.gain.value = 0.104
    breeze.loop = true
    breeze.buffer = noise
    breeze.connect(filter).connect(gain).connect(master)
    breeze.start()
  }
  ctx.resume()
  master.gain.setTargetAtTime(enabled ? 0.65 : 0, ctx.currentTime, 0.09)
}

function call(animal, buffer, rate, level) {
  const source = ctx.createBufferSource(),
    gain = ctx.createGain(),
    pan = ctx.createStereoPanner()
  source.buffer = buffer
  source.playbackRate.value = rate
  gain.gain.value = 0
  source.connect(gain).connect(pan).connect(master)
  const voice = { animal, gain, pan, level }
  active.add(voice)
  source.onended = () => active.delete(voice)
  source.start()
}

function animalSounds(now, animals, x, y, yaw) {
  if (!voices) return
  const speaker = animals.listen(now, x, y)
  if (speaker) {
    const rate = speaker.pitch + Math.random() * 0.06
    if (speaker.kind === 'cat') call(speaker, voices.cat, rate, 0.72)
    else call(speaker, voices.pigeon, rate, 0.56)
  }
  for (const { animal, gain, pan, level } of active) {
    const p = animal.body.position,
      d = Math.hypot(p.x - x, p.z - y, p.y)
    const right = Number.isFinite(d)
      ? ((p.z - y) * Math.cos(yaw) - (p.x - x) * Math.sin(yaw)) / Math.max(1, d)
      : 0
    const volume = animal.flying ? 0 : level * Math.max(0, 1 - d / 9)
    gain.gain.setTargetAtTime(volume, now, 0.04)
    pan.pan.setTargetAtTime(0.8 * right, now, 0.04)
  }
}
export function audioTick(step, animals, x, y, yaw) {
  if (!ctx) return
  const now = ctx.currentTime
  animalSounds(now, animals, x, y, yaw)
  if (step) {
    const source = ctx.createBufferSource(),
      gain = ctx.createGain(),
      filter = ctx.createBiquadFilter()
    source.buffer = noise
    filter.frequency.value = 450 + Math.random() * 340
    gain.gain.setValueAtTime(0.42, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18)
    source.connect(filter).connect(gain).connect(master)
    source.start(now, Math.random() * 2, 0.21)
  }
  if (now > nextBird && !active.size) {
    nextBird = now + 3 + Math.random() * 8
    const base = 2200 + Math.random() * 1300
    for (let j = 0; j < 3; j++) {
      const bird = ctx.createOscillator(),
        gain = ctx.createGain(),
        t = now + 0.16 * j
      bird.frequency.setValueAtTime(base, t)
      bird.frequency.linearRampToValueAtTime(base + 760, t + 0.045)
      bird.frequency.linearRampToValueAtTime(base - 460, t + 0.123)
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(0.024, t + 0.023)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.13)
      bird.connect(gain).connect(master)
      bird.start(t)
      bird.stop(t + 0.14)
    }
  }
}
