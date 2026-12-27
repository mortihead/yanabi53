let ctx,
  master,
  noise,
  nextBird = 0
export function toggle(enabled) {
  if (!ctx) {
    ctx = new AudioContext()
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
export function audioTick(step) {
  if (!ctx) return
  const now = ctx.currentTime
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
  if (now > nextBird) {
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
