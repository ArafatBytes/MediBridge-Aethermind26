import { AnimationClip, Euler, Quaternion, QuaternionKeyframeTrack, VectorKeyframeTrack } from 'three'

const durations = { idle: 3.6, welcome: 3.1, listening: 2.5, speaking: 2.8, happy: 2.6, concerned: 2.4 }
const ease = (a, b, t) => {
  const x = Math.max(0, Math.min(1, (t - a) / (b - a)))
  return x * x * (3 - 2 * x)
}
const windowed = (t, a, b, c, d) => ease(a, b, t) * (1 - ease(c, d, t))
const bell = (t, center, radius) => Math.max(0, 1 - Math.abs(t - center) / radius)

function sample(pose, t) {
  const beat = Math.sin(t * Math.PI * 2)
  const breath = Math.sin(t * Math.PI) ** 2
  let tilt = -0.045,
    nod = 0,
    turn = 0,
    lift = 0,
    left = 0.085,
    right = 0.085,
    open = 0.035
  let leftShut = bell(t, 0.74, 0.04),
    rightShut = leftShut
  let brow = 0,
    tail = 0,
    lean = 0
  if (pose === 'welcome') {
    const wave = windowed(t, 0, 0.22, 0.73, 1)
    right += wave * (2.2 + 0.24 * Math.sin(t * 24)) + 0.35 * ease(0.8, 1, t)
    left += 0.17 * wave
    tilt = 0.15 * wave + 0.065 * ease(0.75, 1, t)
    turn = -0.12 * wave
    open += 0.39 * wave + 0.11 * ease(0.75, 1, t)
    leftShut = Math.max(leftShut, windowed(t, 0.22, 0.28, 0.53, 0.61))
    tail = 0.18 * wave * Math.sin(t * 18)
  } else if (pose === 'listening') {
    const listen = ease(0, 0.35, t)
    tilt = -0.19 * listen
    turn = 0.17 * listen
    nod = -0.09 * listen
    left += 0.22 * listen
  } else if (pose === 'speaking') {
    const phrase = windowed(t, 0, 0.12, 0.84, 1)
    right += phrase * (0.72 + 0.16 * Math.sin(t * 12))
    nod = phrase * (0.025 + 0.065 * Math.sin(t * 17))
    open += phrase * (0.3 + 0.27 * Math.sin(t * 41))
    turn = 0.11 * beat
  } else if (pose === 'happy') {
    const cheer = windowed(t, 0.03, 0.19, 0.76, 0.97)
    right += cheer * (1.9 + 0.22 * Math.sin(t * 21))
    left += cheer * (1.85 - 0.2 * Math.sin(t * 21))
    lift = cheer * 0.22 * Math.abs(Math.sin((t - 0.12) * Math.PI * 2.8))
    leftShut = rightShut = Math.max(leftShut, cheer)
    open += 0.6 * cheer
    tilt = 0.09 * cheer
    tail = 0.22 * beat
  } else if (pose === 'concerned') {
    const care = ease(0, 0.35, t)
    tilt = 0.12 * care
    nod = 0.15 * care
    brow = 0.28 * care
    left += 0.3 * care
    lean = -0.04 * care
  } else {
    nod = -0.032 * breath
    tail = 0.045 * beat
  }
  const eyeScale = (shut) => [1 - 0.12 * shut, Math.max(0.006, 1 - shut), Math.max(0.006, 1 - shut)]
  const lidScale = (shut) => Array(3).fill(Math.max(0.001, ease(0.82, 0.98, shut)))
  return {
    'Doel.position': [0, lift, 0],
    'Body.scale': [1 + 0.009 * breath, 1 + 0.012 * breath, 1 + 0.012 * breath],
    'Neck.quaternion': [nod, turn, tilt],
    'LeftWing.quaternion': [-0.09 + lean, -0.1, -left],
    'RightWing.quaternion': [-0.09 - 0.18 * Math.min(1, right), 0.1, right],
    'Tail.quaternion': [0.04 * breath, tail, 0],
    'Jaw.quaternion': [open, 0, 0],
    'LeftEye.scale': eyeScale(leftShut),
    'RightEye.scale': eyeScale(rightShut),
    'LeftLid.scale': lidScale(leftShut),
    'RightLid.scale': lidScale(rightShut),
    'LeftBrow.scale': Array(3).fill(Math.max(0.001, brow / 0.28)),
    'RightBrow.scale': Array(3).fill(Math.max(0.001, brow / 0.28)),
    'LeftBrow.quaternion': [0, 0, -0.16 + brow],
    'RightBrow.quaternion': [0, 0, 0.16 - brow],
  }
}

export function createClips() {
  return Object.entries(durations).map(([name, duration]) => {
    const count = Math.ceil(duration * 24)
    const times = Array.from({ length: count + 1 }, (_, i) => (duration * i) / count)
    const poses = times.map((_, i) => sample(name, i / count))
    const tracks = Object.keys(poses[0]).map((target) => {
      if (target.endsWith('.quaternion')) {
        const values = poses.flatMap((pose) => new Quaternion().setFromEuler(new Euler(...pose[target])).toArray())
        return new QuaternionKeyframeTrack(target, times, values)
      }
      return new VectorKeyframeTrack(
        target,
        times,
        poses.flatMap((pose) => pose[target]),
      )
    })
    return new AnimationClip(name, duration, tracks).optimize()
  })
}
