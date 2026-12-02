// Звуки приложения: короткие синусоидальные сигналы без аудиофайлов.
const SOUND_KEY = 'movement-hour-sound'

let audioCtx = null
let enabled = readEnabled()

function readEnabled() {
  try { return localStorage.getItem(SOUND_KEY) !== 'off' } catch { return true }
}

function getAudioContext() {
  if (typeof window === 'undefined') return null
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext
  if (!AudioContextConstructor) return null
  if (!audioCtx) audioCtx = new AudioContextConstructor()
  return audioCtx
}

// Вызывается прямо из обработчиков пользовательского ввода: так браузер
// разрешает воспроизведение звука, в том числе на мобильных устройствах.
export function resumeAudio() {
  try {
    const context = getAudioContext()
    if (context && context.state !== 'running') return context.resume().catch(() => {})
  } catch { /* звук необязателен */ }
  return Promise.resolve()
}

export const isSoundEnabled = () => enabled

export function setSoundEnabled(value) {
  enabled = Boolean(value)
  try { localStorage.setItem(SOUND_KEY, enabled ? 'on' : 'off') } catch { /* localStorage может быть недоступен */ }
}

// Частота, задержка, длина ноты, громкость.
function note(context, frequency, delay, duration, volume) {
  const startAt = context.currentTime + delay
  const master = context.createGain()
  master.gain.setValueAtTime(0.0001, startAt)
  master.gain.exponentialRampToValueAtTime(volume, startAt + 0.035)
  master.gain.exponentialRampToValueAtTime(0.0001, startAt + duration)
  master.connect(context.destination)

  for (const [ratio, level] of [[1, 1], [2, 0.16]]) {
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(frequency * ratio, startAt)
    gain.gain.value = level
    oscillator.connect(gain)
    gain.connect(master)
    oscillator.start(startAt)
    oscillator.stop(startAt + duration + 0.05)
  }
}

function play(notes) {
  if (!enabled) return
  try {
    const context = getAudioContext()
    if (!context) return
    if (context.state !== 'running') {
      context.resume().then(() => {
        if (enabled && context.state === 'running') for (const params of notes) note(context, ...params)
      }).catch(() => {})
      return
    }
    for (const params of notes) note(context, ...params)
  } catch { /* звук не должен мешать разминке */ }
}

export const playSessionStart = () => play([[587.33, 0, 0.7, 0.075], [783.99, 0.16, 0.9, 0.065]])
export const playHourReminder = () => play([[523.25, 0, 1.1, 0.075], [659.25, 0.22, 1.3, 0.07]])
export const playStepChange = () => play([[587.33, 0, 0.75, 0.06]])
export const playSessionComplete = () => play([[523.25, 0, 1.4, 0.07], [659.25, 0.12, 1.5, 0.06], [783.99, 0.24, 1.8, 0.055]])
export const playPenguinClick = () => play([[880, 0, 0.11, 0.025]])
export const playWaterSip = () => play([[659.25, 0, 0.16, 0.045], [783.99, 0.11, 0.2, 0.04]])
