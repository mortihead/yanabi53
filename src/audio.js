import { resourceBytes } from './resources.js'
import showers from './sounds/rain.mp3'
import thunder from './sounds/thunder.mp3'
import meow from './sounds/meow.mp3'
import coo from './sounds/coo.mp3'
import idle from './sounds/liaz-idle.mp3'
import drive from './sounds/liaz-drive.mp3'

let ctx,
  master,
  noise,
  nextBird = 0,
  voices,
  loadingVoices,
  engine,
  weatherSound
const active = new Set()

async function decode(resource) {
  const bytes = await resourceBytes(resource)
  return ctx.decodeAudioData(bytes.buffer)
}

export function toggle(enabled) {
  if (!enabled) stopSpeech()
  if (!ctx) {
    ctx = new AudioContext()
    Promise.all([showers, thunder].map(decode))
      .then(([loop, roll]) => {
        weatherSound = makeWeatherSound(loop, roll)
      })
      .catch((error) => console.warn('Не удалось загрузить звуки погоды', error))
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
    Promise.all([idle, drive].map(decode))
      .then(([slow, fast]) => {
        engine = busEngine(slow, fast)
      })
      .catch((error) => console.warn('Не удалось загрузить звук ЛиАЗа', error))
  }
  ctx.resume()
  master.gain.setTargetAtTime(enabled ? 0.65 : 0, ctx.currentTime, 0.09)
}

// На малых оборотах слышен звон, при разгоне его сменяет ровный гул.
function busEngine(slow, fast) {
  const pan = ctx.createStereoPanner(),
    volume = ctx.createGain(),
    filter = ctx.createBiquadFilter()
  volume.gain.value = 0
  filter.Q.value = 0.4
  filter.connect(volume).connect(pan).connect(master)
  function motor(buffer) {
    const source = ctx.createBufferSource(),
      gain = ctx.createGain()
    source.buffer = buffer
    source.loop = true
    source.connect(gain).connect(filter)
    source.start()
    return { gain: gain.gain, rate: source.playbackRate }
  }
  const stand = motor(slow),
    roll = motor(fast)
  let previous = 0
  return (bus, x, y, yaw, aboard) => {
    const t = ctx.currentTime
    if (!bus) {
      volume.gain.setTargetAtTime(0, t, 0.08)
      return
    }
    const dx = bus.position.x - x,
      dy = bus.position.z - y,
      d = Math.hypot(dx, dy)
    const power = Math.min(1, bus.speed / 5.6)
    const near = Math.max(0, 1 - d / 56)
    volume.gain.setTargetAtTime(aboard ? 0.43 : (0.87 * near) / (1 + d * 0.092), t, 0.08)
    if (!near) {
      previous = bus.doors
      return
    }
    pan.pan.setTargetAtTime(
      aboard ? 0 : (0.86 * (dy * Math.cos(yaw) - dx * Math.sin(yaw))) / Math.max(3, d),
      t,
      0.09,
    )
    filter.frequency.setTargetAtTime(aboard ? 3400 : 900 + 6400 * near ** 2, t, 0.15)
    stand.gain.setTargetAtTime(1 - power, t, 0.16)
    roll.gain.setTargetAtTime(1.25 * power, t, 0.16)
    stand.rate.setTargetAtTime(1 + power * 0.09, t, 0.13)
    roll.rate.setTargetAtTime(0.93 + bus.speed * 0.038, t, 0.18)
    // Короткое шипение в начале хода пневмодверей.
    if ((previous === 0 && bus.doors > 0) || (previous === 1 && bus.doors < 1)) {
      const air = ctx.createBufferSource(),
        hiss = ctx.createBiquadFilter(),
        gain = ctx.createGain()
      air.buffer = noise
      hiss.type = 'bandpass'
      hiss.frequency.value = 2400
      gain.gain.setValueAtTime(0.001, t)
      gain.gain.linearRampToValueAtTime(0.28, t + 0.065)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.78)
      air.connect(hiss).connect(gain).connect(filter)
      air.start(t, 1, 0.8)
    }
    previous = bus.doors
  }
}

const recordings = new Map()
let speech
function stopSpeech() {
  speech?.source.stop()
  speech = null
}

export function speak(line, x, z, yaw) {
  if (!ctx) return
  if (line && (speech?.person !== line.person || speech.recording !== line.recording)) {
    stopSpeech()
    const { person, recording } = line
    if (Math.hypot(person.x - x, person.z - z) >= 6.5) return
    // Декодируем каждую запись один раз. Пока она загружается, игрок может уйти или открыть карту.
    if (!recordings.has(recording)) {
      recordings.set(recording, null)
      decode(recording)
        .then((buffer) => recordings.set(recording, buffer))
        .catch((error) => console.warn('Не удалось загрузить реплику', error))
    }
    const buffer = recordings.get(recording)
    if (!buffer) return
    const source = ctx.createBufferSource(),
      gain = ctx.createGain(),
      pan = ctx.createStereoPanner()
    source.buffer = buffer
    source.connect(gain).connect(pan).connect(master)
    speech = { person, recording, source, gain, pan }
    source.onended = () => {
      if (speech?.source === source) speech.ended = true
    }
    source.start()
  }
  if (!speech) return
  // Субтитр может закончиться чуть раньше записи или оставаться на экране после неё.
  if (speech.ended) {
    if (!line) speech = null
    return
  }
  const { person, gain, pan } = speech
  const dx = person.x - x,
    dz = person.z - z
  const distance = Math.hypot(dx, dz)
  if (distance >= 6.5) {
    stopSpeech()
    return
  }
  const right = (dz * Math.cos(yaw) - dx * Math.sin(yaw)) / Math.max(1, distance)
  gain.gain.setTargetAtTime(Math.min(1, (6.5 - distance) / 3.5), ctx.currentTime, 0.045)
  pan.pan.setTargetAtTime(0.8 * right, ctx.currentTime, 0.045)
}

export function muteScene() {
  stopSpeech()
  weatherSound?.update(0, false)
  if (engine) engine(null)
}

function makeWeatherSound(loop, roll) {
  const patter = ctx.createBufferSource(),
    level = ctx.createGain(),
    filter = ctx.createBiquadFilter()
  level.gain.value = 0
  patter.buffer = loop
  patter.loop = true
  patter.connect(level).connect(filter).connect(master)
  patter.start()
  let current
  function strike() {
    const source = ctx.createBufferSource()
    source.buffer = roll
    source.playbackRate.value = 0.83 + 0.24 * Math.random()
    source.connect(filter)
    source.start()
    current = source
    source.onended = () => {
      if (current === source) current = null
    }
  }
  function update(rain, inside) {
    const t = ctx.currentTime
    filter.frequency.setTargetAtTime(inside ? 1150 : 15000, t, 0.14)
    level.gain.setTargetAtTime(rain * (inside ? 0.14 : 0.24), t, 0.18)
    if (rain !== 2 && current) {
      current.stop()
      current = null
    }
  }
  return { strike, update }
}
export function playThunder() {
  weatherSound?.strike()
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
  if (!voices && !loadingVoices && animals) {
    loadingVoices = Promise.all([meow, coo].map(decode))
      .then(([cat, pigeon]) => {
        voices = { cat, pigeon }
      })
      .catch((error) => console.warn('Не удалось загрузить голоса животных', error))
      .finally(() => {
        loadingVoices = null
      })
  }
  if (!voices) return
  const speaker = animals?.listen(now, x, y)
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
export function audioTick(step, animals, x, y, yaw, bus, aboard, rain, inside) {
  if (!ctx) return
  const now = ctx.currentTime
  weatherSound?.update(rain, inside)
  engine?.(bus, x, y, yaw, aboard)
  animalSounds(now, animals, aboard ? Infinity : x, y, yaw)
  if (aboard) return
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
  if (!rain && now > nextBird && !active.size) {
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
