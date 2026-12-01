// Мягкие звуки на Web Audio API: только синусоиды, без внешних файлов.
const SOUND_KEY = 'movement-hour-sound'

let context = null
let enabled = readEnabled()

function readEnabled() {
  try { return localStorage.getItem(SOUND_KEY) !== 'off' } catch { return true }
}

export const isSoundEnabled = () => enabled

export function setSoundEnabled(value) {
  enabled = Boolean(value)
  try { localStorage.setItem(SOUND_KEY, enabled ? 'on' : 'off') } catch { /* localStorage может быть недоступен */ }
}

// Браузеры разрешают звук только после действия пользователя, поэтому контекст
// создаётся лениво, а при первом клике/касании/клавише — возобновляется.
function getContext() {
  const Ctor = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)
  if (!Ctor) return null
  if (!context) context = new Ctor()
  if (context.state === 'suspended') context.resume().catch(() => {})
  return context
}

if (typeof window !== 'undefined') {
  const unlock = () => {
    getContext()
    for (const type of ['pointerdown', 'keydown', 'touchstart']) window.removeEventListener(type, unlock)
  }
  for (const type of ['pointerdown', 'keydown', 'touchstart']) window.addEventListener(type, unlock, { passive: true })
}

// Одна нота: мягкая атака, длинное экспоненциальное затухание, тихий обертон для «деревянного» тембра.
function note(ctx, frequency, start, duration, volume) {
  const at = ctx.currentTime + start
  const master = ctx.createGain()
  master.gain.setValueAtTime(0.0001, at)
  master.gain.exponentialRampToValueAtTime(volume, at + 0.03)
  master.gain.exponentialRampToValueAtTime(0.0001, at + duration)
  master.connect(ctx.destination)
  for (const [ratio, level] of [[1, 1], [2, 0.22]]) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(frequency * ratio, at)
    gain.gain.value = level
    osc.connect(gain)
    gain.connect(master)
    osc.start(at)
    osc.stop(at + duration + 0.05)
  }
}

function play(notes) {
  if (!enabled) return
  try {
    const ctx = getContext()
    if (!ctx) return
    for (const args of notes) note(ctx, ...args)
  } catch { /* звук не критичен */ }
}

// [частота, старт, длительность, громкость]
export const playHourReminder = () => play([[523.25, 0, 1.6, 0.12], [659.25, 0.3, 2, 0.12]])
export const playStepChange = () => play([[587.33, 0, 1.2, 0.08]])
export const playSessionComplete = () => play([[523.25, 0, 2.4, 0.1], [659.25, 0.14, 2.4, 0.1], [783.99, 0.28, 2.8, 0.1]])
