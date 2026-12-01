import type { FocusSound } from '@/state/settings'

/* Focus sounds (AX-09). Every sound is made here, in the browser, from random
   numbers: there are no audio files and nothing is downloaded. One
   AudioContext exists only while a sound plays; it is created on the reader's
   own tap and closed again when the sound stops. */

type Noise = Exclude<FocusSound, 'off'>
type Fill = (out: Float32Array, sampleRate: number) => void

/** Whatever the volume slider says, the output never goes above this: about −24 to −28 dBFS, a quiet bed of sound. */
const MAX_GAIN = 0.25
/** Seconds. Short ramps on start, stop and switch, so nothing clicks. */
const RAMP = 0.3
/** Seconds the timer takes to fade a sound out. */
export const FADE_OUT = 4
/** Seconds of noise in one loop, and how much of it is blended across the loop point. */
const LOOP = 8
const SEAM = 0.25

const white: Fill = (out) => {
  for (let i = 0; i < out.length; i++) out[i] = Math.random() * 2 - 1
}

// Paul Kellet's filter: white noise in, pink noise (−3 dB per octave) out.
const pink: Fill = (out) => {
  let b0 = 0
  let b1 = 0
  let b2 = 0
  let b3 = 0
  let b4 = 0
  let b5 = 0
  let b6 = 0
  for (let i = 0; i < out.length; i++) {
    const w = Math.random() * 2 - 1
    b0 = 0.99886 * b0 + w * 0.0555179
    b1 = 0.99332 * b1 + w * 0.0750759
    b2 = 0.969 * b2 + w * 0.153852
    b3 = 0.8665 * b3 + w * 0.3104856
    b4 = 0.55 * b4 + w * 0.5329522
    b5 = -0.7616 * b5 - w * 0.016898
    out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11
    b6 = w * 0.115926
  }
}

// A leaky integrator: each sample drifts a little from the last (−6 dB per octave), the deep hum of brown noise.
const brown: Fill = (out) => {
  let last = 0
  for (let i = 0; i < out.length; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02
    out[i] = last * 3.5
  }
}

// Rain's patter: many tiny ticks and a few fuller drops, each a burst of noise that dies away in milliseconds.
const patter: Fill = (out, sampleRate) => {
  const drops = (out.length / sampleRate) * 90
  for (let n = 0; n < drops; n++) {
    const full = Math.random() < 0.04
    const decay = sampleRate * (full ? 0.012 : 0.003)
    const level = full ? 0.5 + Math.random() * 0.5 : 0.08 + Math.random() * 0.25
    const start = Math.floor(Math.random() * out.length)
    const end = Math.min(out.length, start + Math.floor(decay * 6))
    for (let i = start; i < end; i++) out[i] += (Math.random() * 2 - 1) * level * Math.exp(-(i - start) / decay)
  }
}

/** Gains that bring the three plain noises to about the same loudness to the ear (A-weighted). */
const PLAIN: Record<Exclude<Noise, 'rain'>, { fill: Fill; gain: number }> = {
  white: { fill: white, gain: 0.285 },
  pink: { fill: pink, gain: 1 },
  brown: { fill: brown, gain: 1.25 },
}

/** A stereo buffer of noise that repeats without an audible join. */
function loop(ctx: AudioContext, fill: Fill, seconds = LOOP) {
  const length = Math.round(seconds * ctx.sampleRate)
  const seam = Math.round(SEAM * ctx.sampleRate)
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate)
  for (let channel = 0; channel < 2; channel++) {
    const samples = new Float32Array(length + seam)
    fill(samples, ctx.sampleRate)
    // Blend what would have come after the end into the start (equal power), so the loop point cannot be heard.
    for (let i = 0; i < seam; i++) {
      const mix = i / seam
      samples[i] = samples[i] * Math.sqrt(mix) + samples[length + i] * Math.sqrt(1 - mix)
    }
    buffer.copyToChannel(samples.subarray(0, length), channel)
  }
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.loop = true
  return source
}

function filter(ctx: AudioContext, type: BiquadFilterType, frequency: number, q = Math.SQRT1_2) {
  const node = ctx.createBiquadFilter()
  node.type = type
  node.frequency.value = frequency
  node.Q.value = q
  return node
}

function gain(ctx: AudioContext, value: number) {
  const node = ctx.createGain()
  node.gain.value = value
  return node
}

interface Voice {
  out: GainNode
  sources: AudioScheduledSourceNode[]
}

function build(ctx: AudioContext, kind: Noise): Voice {
  const out = gain(ctx, 0)
  const sources: AudioScheduledSourceNode[] = []

  if (kind === 'rain') {
    // The body of the rain: noise kept to the band where rainfall lives, rising and falling slowly.
    const bed = loop(ctx, pink)
    const swell = gain(ctx, 0.95)
    bed.connect(filter(ctx, 'highpass', 500)).connect(filter(ctx, 'lowpass', 7000)).connect(swell).connect(out)
    // Two slow waves whose periods never line up, so the swell does not repeat in a way the ear can catch.
    for (const hz of [0.07, 0.11]) {
      const wave = ctx.createOscillator()
      wave.frequency.value = hz
      wave.connect(gain(ctx, 0.07)).connect(swell.gain)
      sources.push(wave)
    }
    // Sparse, soft drops on top. A different loop length keeps the two layers from repeating together.
    const drops = loop(ctx, patter, LOOP - 1)
    drops.connect(filter(ctx, 'bandpass', 2500, 0.6)).connect(filter(ctx, 'lowpass', 6000)).connect(gain(ctx, 1.9)).connect(out)
    sources.push(bed, drops)
  } else {
    const noise = loop(ctx, PLAIN[kind].fill)
    noise.connect(gain(ctx, PLAIN[kind].gain)).connect(out)
    sources.push(noise)
  }

  for (const source of sources) source.start()
  return { out, sources }
}

let ctx: AudioContext | null = null
let master: GainNode | null = null
let voice: Voice | null = null
let closing = 0

const capped = (volume: number) => MAX_GAIN * Math.min(1, Math.max(0, volume))

/** Fade a voice to silence, then stop its sources on the audio clock and let go of its nodes. */
function release(audio: AudioContext, old: Voice, seconds: number) {
  const now = audio.currentTime
  old.out.gain.cancelScheduledValues(now)
  old.out.gain.setValueAtTime(old.out.gain.value, now)
  old.out.gain.linearRampToValueAtTime(0, now + seconds)
  for (const source of old.sources) source.stop(now + seconds + 0.05)
  old.sources[0].onended = () => old.out.disconnect()
}

/** Start a sound, or cross-fade to it from the one that is playing. Call from a tap: browsers only start audio then. */
export function playSound(kind: Noise, volume: number) {
  if (!('AudioContext' in window)) return
  window.clearTimeout(closing)
  if (!ctx || !master) {
    ctx = new AudioContext()
    master = gain(ctx, capped(volume))
    master.connect(ctx.destination)
  }
  void ctx.resume()
  if (voice) release(ctx, voice, RAMP)
  voice = build(ctx, kind)
  voice.out.connect(master)
  voice.out.gain.setValueAtTime(0, ctx.currentTime)
  voice.out.gain.linearRampToValueAtTime(1, ctx.currentTime + RAMP)
}

export function setSoundVolume(volume: number) {
  if (ctx && master) master.gain.setTargetAtTime(capped(volume), ctx.currentTime, 0.05)
}

/** Fade out and release everything: the sources stop and the AudioContext is closed. */
export function stopSound(seconds = RAMP) {
  if (!ctx || !voice) return
  release(ctx, voice, seconds)
  voice = null
  const ending = ctx
  closing = window.setTimeout(
    () => {
      void ending.close()
      if (ctx === ending) ctx = master = null
    },
    seconds * 1000 + 200,
  )
}
