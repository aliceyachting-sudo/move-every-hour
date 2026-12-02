import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { Bell, BellOff, CalendarClock, Check, ChevronLeft, ChevronRight, Clock3, Footprints, Hand, Heart, Pause, Play, RotateCcw, Settings, SkipForward, Sparkles, Sun, Timer, Volume2, VolumeX, X } from 'lucide-react'
import Medal from './components/Medal.jsx'
import Penguin from './components/Penguin.jsx'
import { petPalettes } from './components/CharacterRig.jsx'
import scarfAsset from './assets/svg/acc-scarf.svg?url'
import glassesAsset from './assets/svg/acc-glasses.svg?url'
import headphonesAsset from './assets/svg/cc-headphones.svg?url'
import waterAsset from './assets/svg/prop-water.svg?url'
import lampAsset from './assets/svg/prop-lamp.svg?url'
import monitorAsset from './assets/svg/prop-monitor.svg?url'
import laptopAsset from './assets/svg/prop-laptop.svg?url'
import winterAsset from './assets/svg/season-winter.svg?url'
import { exercises, pickExercises, routines, zones } from './data/exercises.js'
import ru from './locales/ru.json'
import en from './locales/en.json'
import { cloudConfigured, supabase } from './lib/supabase.js'
import { isSoundEnabled, playHourReminder, playPenguinClick, playSessionComplete, playSessionStart, playStepChange, playWaterSip, resumeAudio, setSoundEnabled } from './lib/sound.js'
import './App.css'
import './visual-refresh.css'
import './cloud.css'

const STORAGE_KEY = 'movement-hour-state'
const today = () => new Date().toLocaleDateString('sv-SE')
const freshState = () => ({ date: today(), counts: {}, sessions: 0, lastZones: [], history: [], streakCount: 0, lastActiveDate: null, achievements: [], displayName: '', reminders: true, startHour: 10, endHour: 21, interval: 60, nextAt: Date.now() + 60 * 60 * 1000, settings: { mode: 'remote', waterEnabled: false, city: 'Москва', lang: 'ru' }, petDna: { palette: 'classic', accessory: 'none', petName: 'Пинго' }, isPro: false, waterSips: 0, waterDate: today() })
function resetDailyState(previous) {
  return { ...previous, date: today(), counts: {}, sessions: 0, lastZones: [], waterSips: 0, waterDate: today(), nextAt: Date.now() + previous.interval * 60 * 1000 }
}
function readState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (!saved) return freshState()
    const merged = { ...freshState(), ...saved, settings: { ...freshState().settings, ...saved.settings }, petDna: { ...freshState().petDna, ...saved.petDna }, history: Array.isArray(saved.history) ? saved.history : [], streakCount: saved.streakCount || 0, lastActiveDate: saved.lastActiveDate || null, achievements: saved.achievements || [], isPro: false }
    return saved.date === today() ? merged : { ...resetDailyState(merged), waterSips: 0, waterDate: today() }
  } catch { return freshState() }
}
const yesterday = (date) => { const value = new Date(`${date}T12:00:00`); value.setDate(value.getDate() - 1); return value.toLocaleDateString('sv-SE') }
const migrateCounts = (counts = {}) => ({ ...counts, eyes: Math.max(Number(counts.eyes) || 0, Number(counts.hands_eyes) || 0), wrists: Math.max(Number(counts.wrists) || 0, Number(counts.hands_eyes) || 0), hips: Math.max(Number(counts.hips) || 0, Number(counts.knees) || 0) })
const mergeCounts = (first = {}, second = {}) => { const a = migrateCounts(first); const b = migrateCounts(second); return Object.fromEntries(zones.map(({ id }) => [id, Math.max(Number(a[id]) || 0, Number(b[id]) || 0)]).filter(([, count]) => count > 0)) }
const mergeAchievements = (...lists) => [...new Set(lists.flatMap((list) => Array.isArray(list) ? list : []))]
const formatTime = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
const warmupWord = (count) => count % 10 === 1 && count % 100 !== 11 ? 'разминка' : count % 10 >= 2 && count % 10 <= 4 && (count % 100 < 12 || count % 100 > 14) ? 'разминки' : 'разминок'
const weatherLabel = (code) => code === 0 ? 'Ясно' : code < 3 ? 'Переменная облачность' : code < 50 ? 'Облачно' : code < 70 ? 'Осадки' : 'Снег'

function isActiveWindow(time, startHour, endHour) {
  const date = new Date(time)
  const minute = date.getHours() * 60 + date.getMinutes()
  return minute >= startHour * 60 && minute < endHour * 60
}

function BodyMap({ counts, onSelect, activeZone, onHover, golden, petDna }) {
  const points = {
    neck: [[110, 121]],
    eyes: [[110, 127]],
    wrists: [[44, 160], [176, 160]],
    shoulders: [[60, 114], [160, 114]],
    chest: [[110, 144]],
    lower_back: [[110, 172]],
    hips: [[70, 166], [150, 166], [90, 188], [130, 188]],
    feet: [[76, 203], [144, 203]],
  }
  const markerProps = (id) => ({
    className: `zone-marker-group ${counts[id] >= 2 ? 'is-amber' : counts[id] === 1 ? 'is-blue' : 'is-neutral'}${activeZone === id ? ' is-active' : ''}`,
    onPointerEnter: () => onHover(id),
    onPointerLeave: () => onHover(null),
    onFocus: () => onHover(id),
    onBlur: () => onHover(null),
    onClick: () => { resumeAudio(); onHover(id); onSelect(id) },
    onKeyDown: (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        resumeAudio()
        onHover(id)
        onSelect(id)
      }
    },
    tabIndex: 0,
    role: 'button',
    'aria-label': `${zones.find((zone) => zone.id === id)?.label}: ${counts[id] || 0} раз. Открыть упражнения`,
  })

  const activeLabel = (() => {
    const spots = points[activeZone]
    const text = zones.find((zone) => zone.id === activeZone)?.label
    if (!spots || !text) return null
    const w = text.length * 5.4 + 16
    const x = Math.min(Math.max(spots.reduce((sum, [px]) => sum + px, 0) / spots.length, w / 2 + 4), 220 - w / 2 - 4)
    return { text, w, x, y: Math.min(Math.min(...spots.map(([, py]) => py)) - 18, 222) }
  })()
  return <MotionConfig reducedMotion="always">
    <Penguin className={`body-map${golden ? ' is-golden' : ''}`} animationType="idle" golden={golden} petDna={petDna}>
      <g className={`zone-markers${activeZone ? ' has-active' : ''}`} transform="translate(179 -365) scale(3.03 5.9146)">
        {Object.entries(points).flatMap(([id, locations]) => locations.map(([cx, cy], index) => (
          <g key={`${id}-${index}`} {...markerProps(id)} transform={`translate(${cx} ${cy})`}>
            <circle className="marker-hit-area" r="12" />
            <circle className="marker-glow" r="10" />
            <circle className="marker-core" r="4.5" />
          </g>
        )))}
        {activeLabel && <g className="zone-tooltip" pointerEvents="none" transform={`translate(${activeLabel.x} ${activeLabel.y}) scale(.33003 .16907)`}>
          <rect x={-activeLabel.w / 2} y="-9" width={activeLabel.w} height="18" rx="9" />
          <text textAnchor="middle" y="3.5">{activeLabel.text}</text>
        </g>}
      </g>
    </Penguin>
  </MotionConfig>
}
function App() {
  const [data, setData] = useState(readState)
  const [sceneMode, setSceneMode] = useState(() => localStorage.getItem('pingo-scene-mode') === 'full')
  const [settingsModal, setSettingsModal] = useState(false)
  const [lampOnCall, setLampOnCall] = useState(false)
  const [weather, setWeather] = useState(null)
  const [screen, setScreen] = useState('home')
  const [debugExerciseId, setDebugExerciseId] = useState(exercises[0].id)
  const [session, setSession] = useState(null)
  const [completedZones, setCompletedZones] = useState([])
  const [remaining, setRemaining] = useState(90)
  const [paused, setPaused] = useState(false)
  const [toast, setToast] = useState('')
  const [selectedZone, setSelectedZone] = useState(null)
  const [hoveredZone, setHoveredZone] = useState(null)
  const [now, setNow] = useState(Date.now())
  const [allDoneAtStart, setAllDoneAtStart] = useState(false)
  const [soundOn, setSoundOn] = useState(() => data.settings.mode === 'office' ? false : isSoundEnabled())
  const locale = data.settings?.lang === 'en' ? en : ru
  const [displayNameDraft, setDisplayNameDraft] = useState(data.displayName || '')
  const [profileMessage, setProfileMessage] = useState('')
  const [showCompletionMessage, setShowCompletionMessage] = useState(false)
  const [cloudStatus, setCloudStatus] = useState(cloudConfigured ? 'connecting' : 'local')
  const [cloudUser, setCloudUser] = useState(null)
  const [cloudMessage, setCloudMessage] = useState('')
  const [cloudModal, setCloudModal] = useState(false)
  const [cloudEmail, setCloudEmail] = useState('')
  const [emailMode, setEmailMode] = useState('link')
  const [emailBusy, setEmailBusy] = useState(false)
  const loadedCloudUser = useRef(null)
  const latest = useRef({})
  const activeWindow = isActiveWindow(now, data.startHour, data.endHour)
  const displayName = data.displayName?.trim() || ''
  const greetingName = displayName || (data.settings.lang === 'en' ? 'Pingo' : 'Пинго')
  const praiseName = displayName || (data.settings.lang === 'en' ? 'Pingo' : 'Пинго')
  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)) }, [data])
  useEffect(() => { localStorage.setItem('pingo-scene-mode', sceneMode ? 'full' : 'lite') }, [sceneMode])
  useEffect(() => { if (data.settings.mode === 'office' && !soundOn) setSoundEnabled(false) }, [])
  useEffect(() => {
    if (!supabase) return undefined
    let active = true
    let booting = true

    async function loadProgress(userId) {
      if (!active || loadedCloudUser.current === userId) return
      setCloudStatus('loading')
      const { data: row, error } = await supabase.from('user_progress').select('user_id, streak_count, last_active_date, completed_zones, achievements, display_name, settings, pet_dna, water_sips, water_date, is_pro').eq('user_id', userId).maybeSingle()
      if (!active) return
      if (error) {
        setCloudStatus('error')
        setCloudMessage('Не удалось загрузить прогресс. Проверь таблицу user_progress и политики доступа.')
        loadedCloudUser.current = userId
        return
      }
      if (row) {
        const cloudCounts = row.last_active_date === today() ? row.completed_zones || {} : {}
        setData((prev) => ({
          ...prev,
          counts: mergeCounts(prev.date === today() ? prev.counts : {}, cloudCounts),
          streakCount: Math.max(prev.streakCount || 0, Number(row.streak_count) || 0),
          lastActiveDate: [prev.lastActiveDate, row.last_active_date].filter(Boolean).sort().at(-1) || null,
          achievements: mergeAchievements(prev.achievements, row.achievements),
          displayName: row.display_name == null ? prev.displayName || '' : row.display_name.trim(),
          settings: { ...prev.settings, ...(row.settings || {}) },
          petDna: { ...prev.petDna, ...(row.pet_dna || {}) },
          isPro: Boolean(row.is_pro),
          waterSips: row.water_date === today() ? Number(row.water_sips) || 0 : prev.waterDate === today() ? prev.waterSips : 0,
          waterDate: today(),
        }))
      }
      loadedCloudUser.current = userId
      setCloudStatus('ready')
      setCloudMessage('')
    }

    async function startAuth() {
      try {
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession()
        if (sessionError) throw sessionError
        let session = sessionData.session
        if (!session) {
          const { data: authData, error } = await supabase.auth.signInAnonymously()
          if (error) throw error
          session = authData.session
        }
        if (!active || !session?.user) return
        setCloudUser(session.user)
        await loadProgress(session.user.id)
      } catch (error) {
        if (!active) return
        setCloudStatus('error')
        setCloudMessage(error.message || 'Не удалось подключиться к облаку. Прогресс останется на устройстве.')
      } finally {
        booting = false
      }
    }

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return
      if (!session?.user) {
        if (booting) return
        setCloudUser(null)
        setCloudStatus('error')
        return
      }
      setCloudUser(session.user)
      if (!booting && (event === 'SIGNED_IN' || event === 'USER_UPDATED')) {
        window.setTimeout(() => {
          if (!active) return
          loadedCloudUser.current = null
          void loadProgress(session.user.id)
        }, 0)
      }
    })
    void startAuth()
    return () => { active = false; authListener.subscription.unsubscribe() }
  }, [])
  useEffect(() => {
    if (!supabase || cloudStatus !== 'ready' || !cloudUser?.id) return
    const row = {
      user_id: cloudUser.id,
      streak_count: data.streakCount || 0,
      last_active_date: data.lastActiveDate,
      completed_zones: data.date === today() ? data.counts : {},
      achievements: data.achievements || [],
      display_name: data.displayName || '',
      settings: data.settings,
      pet_dna: data.petDna,
      water_sips: data.waterDate === today() ? data.waterSips : 0,
      water_date: today(),
    }
    supabase.from('user_progress').upsert(row, { onConflict: 'user_id' }).then(({ error }) => {
      if (error) {
        setCloudStatus('error')
        setCloudMessage('Не удалось сохранить прогресс. Проверь таблицу user_progress и политики доступа.')
      }
    })
  }, [data, cloudStatus, cloudUser])
  // Свежие значения для колбэков таймеров: сами интервалы при этом не пересоздаются.
  useEffect(() => { latest.current = { data, screen, session, remaining, advanceExercise } })
  // Раз в секунду: обновляем «сейчас», сбрасываем день и напоминаем о разминке — всё в колбэке таймера.
  useEffect(() => {
    const id = setInterval(() => {
      const current = latest.current
      const time = Date.now()
      setNow(time)
      if (current.data.date !== today()) { setData((prev) => resetDailyState(prev)); return }
      if (!current.data.reminders || current.screen === 'active' || time < current.data.nextAt || !isActiveWindow(time, current.data.startHour, current.data.endHour)) return
      notify('Пора размяться', 'Встаньте и разомните плечи.')
      playHourReminder()
      setToast('Пора размяться')
      setData((prev) => ({ ...prev, nextAt: time + prev.interval * 60 * 1000 }))
    }, 1000)
    return () => clearInterval(id)
  }, [])
  useEffect(() => { if (!toast) return; const timeout = setTimeout(() => setToast(''), 3500); return () => clearTimeout(timeout) }, [toast])
  useEffect(() => {
    if (!showCompletionMessage) return undefined
    const timeout = setTimeout(() => setShowCompletionMessage(false), 6000)
    return () => clearTimeout(timeout)
  }, [showCompletionMessage])
  useEffect(() => {
    if (!sceneMode || !data.settings.city?.trim()) return undefined
    const controller = new AbortController()
    const loadWeather = async () => {
      try {
        const query = encodeURIComponent(data.settings.city.trim())
        const locationResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${query}&count=1&language=ru&format=json`, { signal: controller.signal })
        if (!locationResponse.ok) throw new Error('location')
        const location = (await locationResponse.json()).results?.[0]
        if (!location) throw new Error('location')
        const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,weather_code&temperature_unit=celsius`, { signal: controller.signal })
        if (!weatherResponse.ok) throw new Error('weather')
        const current = (await weatherResponse.json()).current
        if (current && !controller.signal.aborted) setWeather({ city: location.name, temperature: Math.round(current.temperature_2m), label: weatherLabel(current.weather_code) })
      } catch (error) {
        if (error.name !== 'AbortError') setWeather(null)
      }
    }
    const timeout = window.setTimeout(() => { void loadWeather() }, 350)
    return () => { window.clearTimeout(timeout); controller.abort() }
  }, [sceneMode, data.settings.city])
  // Таймер упражнения: по достижении нуля переходим дальше прямо в колбэке интервала.
  const exerciseRunning = Boolean(session) && !paused
  useEffect(() => {
    if (!exerciseRunning) return
    const timer = setInterval(() => {
      const current = latest.current
      if (current.remaining <= 1) { setRemaining(0); current.advanceExercise(true) } else setRemaining(current.remaining - 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [exerciseRunning])

  function notify(title, body) {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted' && document.hidden) new Notification(title, { body, icon: `${import.meta.env.BASE_URL}pwa-icon.svg` })
  }
  function toggleSound() {
    resumeAudio()
    const next = !soundOn
    setSoundEnabled(next)
    setSoundOn(next)
    if (next) playStepChange()
  }
  function startSession(zoneId = null, prescribed = null) {
    resumeAudio()
    playSessionStart()
    setShowCompletionMessage(false)
    const recentHistory = data.history.filter((item) => (Date.now() - new Date(`${item.date}T12:00:00`).getTime()) <= 7 * 86400000).map((item) => item.id)
    const plan = prescribed || pickExercises(data.counts, data.lastZones, recentHistory, data.settings.mode)
    if (zoneId) {
      const options = exercises.filter((item) => item.zone === zoneId && item.modes.includes(data.settings.mode))
      const fresh = options.filter((item) => !recentHistory.includes(item.id))
      const pool = fresh.length >= 2 ? fresh : options
      setSession([...pool].sort(() => Math.random() - 0.5).slice(0, 2))
    } else setSession(plan)
    setAllDoneAtStart(allZonesDone); setCompletedZones([]); setRemaining(90); setPaused(false); setSelectedZone(null); setScreen('active')
  }
  function startRoutine(key) {
    const plan = routines[key].exerciseIds.map((id) => { const item = exercises.find((exercise) => exercise.id === id); return item ? { ...item, duration: 75 } : null }).filter(Boolean)
    setSession(plan); setAllDoneAtStart(allZonesDone); setCompletedZones([]); setRemaining(75); setPaused(false); setSelectedZone(null); setShowCompletionMessage(false); resumeAudio(); playSessionStart(); setScreen('active')
  }
  function advanceExercise(completed = false) {
    if (!session) return
    const currentExercise = session[0]
    const nextCompletedZones = completed ? [...completedZones, currentExercise.zone] : completedZones

    const newCounts = completed ? { ...data.counts, [currentExercise.zone]: (data.counts[currentExercise.zone] || 0) + 1 } : data.counts
    const justClosedAll = completed && session.length === 1 && !allDoneAtStart && zones.every((zone) => (newCounts[zone.id] || 0) >= 1)

    if (completed) {
      setCompletedZones(nextCompletedZones)
      setData((prev) => ({
        ...prev,
        counts: { ...prev.counts, [currentExercise.zone]: (prev.counts[currentExercise.zone] || 0) + 1 },
        sessions: session.length === 1 ? prev.sessions + 1 : prev.sessions,
        lastZones: session.length === 1 ? nextCompletedZones : prev.lastZones,
        streakCount: prev.lastActiveDate === today() ? (prev.streakCount || 0) : prev.lastActiveDate === yesterday(today()) ? (prev.streakCount || 0) + 1 : 1,
        lastActiveDate: today(),
        achievements: justClosedAll ? mergeAchievements(prev.achievements, [`golden-day-${today()}`]) : prev.achievements || [],
        history: [...(prev.history || []), { id: currentExercise.id, date: today() }].slice(-120),
        nextAt: session.length === 1 ? Date.now() + prev.interval * 60 * 1000 : prev.nextAt,
      }))
    }

    if (session.length > 1) {
      playStepChange()
      setSession((items) => items.slice(1))
      setRemaining(session[1].duration || 90)
      return
    }

    if (!completed && nextCompletedZones.length > 0) {
      setData((prev) => ({ ...prev, lastZones: nextCompletedZones }))
    }
    if (completed) playSessionComplete()
    setSession(null)
    if (justClosedAll) { setScreen('reward'); return }
    setScreen('home')
    const sessionHadMovement = nextCompletedZones.length > 0
    if (sessionHadMovement) setShowCompletionMessage(true)
    setToast(sessionHadMovement ? `Отлично размялись, ${praiseName}!` : 'Разминка завершена.')
  }
  const allZonesDone = zones.every((zone) => (data.counts[zone.id] || 0) >= 1)
  const activeExercise = session?.[0]
  const debugExercise = exercises.find((exercise) => exercise.id === debugExerciseId) || exercises[0]
  const secondsUntil = Math.max(0, Math.ceil((data.nextAt - now) / 1000))
  const dateLabel = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

  async function enableNotifications() {
    if (typeof Notification === 'undefined') { setToast('Уведомления в этом браузере недоступны'); return }
    const permission = await Notification.requestPermission()
    setData((current) => ({ ...current, reminders: permission === 'granted' }))
    setToast(permission === 'granted' ? 'Напоминания включены' : 'Разрешение на уведомления не получено')
  }
  function updateData(key, value) { setData((current) => ({ ...current, [key]: value, nextAt: key === 'interval' ? Date.now() + Number(value) * 60000 : key === 'nextAt' ? value : current.nextAt })) }
  function updateSettings(key, value) {
    setData((current) => ({ ...current, settings: { ...current.settings, [key]: value } }))
    if (key === 'mode' && value === 'office') { setSoundEnabled(false); setSoundOn(false) }
  }
  function registerWaterSip() {
    const sipCount = data.waterDate === today() ? data.waterSips : 0
    setData((current) => ({ ...current, waterSips: sipCount + 1, waterDate: today() }))
    playWaterSip()
  }
  function openProfile() {
    setDisplayNameDraft(data.displayName || '')
    setProfileMessage('')
    setCloudMessage('')
    setCloudEmail('')
    setEmailMode('link')
    setCloudModal(true)
  }
  async function saveDisplayName(event) {
    event.preventDefault()
    const name = displayNameDraft.trim().slice(0, 40)
    setData((prev) => ({ ...prev, displayName: name }))
    setProfileMessage('Имя сохранено на устройстве.')

    if (!supabase || !cloudUser?.id || cloudStatus !== 'ready') return
    try {
      const { error } = await supabase.from('user_progress').upsert({
        user_id: cloudUser.id,
        streak_count: data.streakCount || 0,
        last_active_date: data.lastActiveDate,
        completed_zones: data.date === today() ? data.counts : {},
        achievements: data.achievements || [],
        display_name: name,
      }, { onConflict: 'user_id' })
      if (error) setProfileMessage('Имя сохранено на устройстве, но не удалось отправить его в облако.')
      else setProfileMessage('Имя сохранено на устройстве и в облаке.')
    } catch {
      setProfileMessage('Имя сохранено на устройстве, но не удалось отправить его в облако.')
    }
  }
  async function submitCloudEmail(event) {
    event.preventDefault()
    if (!supabase) { setCloudMessage('Подключение к облаку не настроено. Проверь .env и переменные сборки GitHub Pages.'); return }
    const email = cloudEmail.trim()
    if (!email) { setCloudMessage('Введи адрес электронной почты.'); return }
    setEmailBusy(true)
    setCloudMessage('')
    try {
      const emailRedirectTo = window.location.origin + window.location.pathname
      if (emailMode === 'link') {
        const { data: { session: currentSession }, error: sessionError } = await supabase.auth.getSession()
        if (sessionError) throw sessionError
        let currentUser = currentSession?.user
        if (!currentSession) {
          const { data: anonymousData, error } = await supabase.auth.signInAnonymously()
          if (error) throw error
          currentUser = anonymousData.session?.user
          if (currentUser) {
            const { error: saveError } = await supabase.from('user_progress').upsert({ user_id: currentUser.id, streak_count: data.streakCount || 0, last_active_date: data.lastActiveDate, completed_zones: data.date === today() ? data.counts : {}, achievements: data.achievements || [], display_name: data.displayName || '', settings: data.settings, pet_dna: data.petDna, water_sips: data.waterDate === today() ? data.waterSips : 0, water_date: today() }, { onConflict: 'user_id' })
            if (saveError) throw saveError
          }
        }
        const { error } = await supabase.auth.updateUser({ email }, { emailRedirectTo })
        if (error) {
          if (!/session|token|conflict|already|identity/i.test(error.message || '')) throw error
          const { error: otpError } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo } })
          if (otpError) throw otpError
        }
        setCloudMessage(`Отправили письмо на ${email}. Нажми на кнопку внутри письма — и прогресс закрепится за тобой`)
      } else {
        const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo } })
        if (error) throw error
        setCloudMessage(`Отправили письмо на ${email}. Нажми на кнопку внутри письма — и прогресс откроется на этом устройстве`)
      }
    } catch (error) {
      setCloudMessage(error.message || 'Не удалось отправить письмо. Попробуй ещё раз.')
    } finally { setEmailBusy(false) }
  }

  return <main className="app-shell">
    <header className="topbar"><a className="brand" href="#home" onClick={(event) => { event.preventDefault(); setScreen('home') }}><span className="brand-mark">🐧</span><span>{locale.appName} (Pingo)</span></a>{import.meta.env.DEV && screen === 'home' && <button className="dev-tool-button" onClick={() => setScreen('animations')}>Все движения</button>}<div className="topbar-right"><button className={`scene-toggle${sceneMode ? ' is-selected' : ''}`} onClick={() => setSceneMode((value) => !value)} aria-pressed={sceneMode}>{sceneMode ? 'Full' : 'Lite'}{sceneMode && !data.isPro && <small> · preview</small>}</button><span className="date-label"><Sun size={15}/>{dateLabel}</span><button className="icon-button" aria-label={soundOn ? 'Выключить звук' : 'Включить звук'} aria-pressed={soundOn} onClick={toggleSound}>{soundOn ? <Volume2 size={18}/> : <VolumeX size={18}/>}</button><button className="icon-button" aria-label="Уведомления" onClick={enableNotifications}>{data.reminders ? <Bell size={18}/> : <BellOff size={18}/>}</button><button className="icon-button" aria-label="Открыть настройки" onClick={() => setSettingsModal(true)}><Settings size={18}/></button><button className="avatar" aria-label="Открыть профиль" onClick={openProfile}>{displayName ? displayName[0].toLocaleUpperCase("ru-RU") : "🐧"}</button></div></header>

    <AnimatePresence mode="wait">
      {screen === 'home' && <motion.div key="home" className={sceneMode ? 'page is-full-page' : 'page'} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
        {sceneMode && <section className="full-scene">
          <div className="scene-sky" onClick={() => setSettingsModal(true)} role="button" tabIndex={0} aria-label="Открыть настройки сцены" onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') setSettingsModal(true) }}><span className="scene-sun"/><span className="scene-cloud scene-cloud-one"/><span className="scene-cloud scene-cloud-two"/><div className="scene-window-content"><span className="section-kicker">ЗА ОКНОМ · {weather?.city || data.settings.city || 'МОСКВА'}</span><b>{weather ? `${weather.temperature}°` : 'Погода'}</b><small>{weather?.label || 'Open-Meteo'}</small><span className="window-open-settings">Настроить город и сцену</span></div></div>
          <img className="scene-winter" src={winterAsset} alt="" aria-hidden="true"/>
          <div className="scene-copy"><span className="eyebrow"><Sparkles size={14}/> ТВОЯ КОМНАТА</span><h1>{greetingName}, давай потянемся?</h1><button className="primary-button" onClick={() => startSession()}><Play size={16} fill="currentColor"/> Быстрая разминка <span className="button-duration">3 мин</span></button></div>
          <div className="scene-character"><Penguin animationType="idle" className="scene-penguin" golden={allZonesDone} petDna={data.petDna} onPointerDown={resumeAudio} onClick={() => { resumeAudio(); playPenguinClick() }}/><div className="scene-character-shadow"/></div>
          <div className="scene-props"><button className={`scene-lamp${lampOnCall ? ' is-on-call' : ''}`} onClick={() => setLampOnCall((value) => !value)} aria-pressed={lampOnCall} aria-label={lampOnCall ? 'Выключить режим на созвоне' : 'Включить режим на созвоне'}><img src={lampAsset} alt=""/><span>{lampOnCall ? 'Я на созвоне' : 'Настольная лампа'}</span></button><img className="scene-computer" src={data.settings.mode === 'office' ? monitorAsset : laptopAsset} alt={data.settings.mode === 'office' ? 'Монитор' : 'Ноутбук'}/><button className="scene-water" onClick={registerWaterSip} aria-label={`Выпить воды: ${data.waterSips} глотков`}><img src={waterAsset} alt="Стакан воды с лимоном"/><span>{data.waterSips} глотков</span></button></div>
          <div className="scene-mode-label">{data.settings.mode === 'office' ? 'ОФИС' : 'УДАЛЁНКА'} · {data.petDna.petName || 'ПИНГО'}</div>
        </section>}
        <section className="welcome-card"><div className="welcome-copy"><span className="eyebrow"><Sparkles size={14}/> {locale.welcomeEyebrow}</span><h1>{locale.hello}, {greetingName}!<br/><span>{locale.welcomeTitle}</span></h1><p>{locale.welcomeSubtitle}</p><button className="primary-button" onClick={() => startSession()}><Play size={16} fill="currentColor"/> {locale.go} <span className="button-duration">3 мин</span></button><span className="gentle-note"><Heart size={13}/> {locale.sitHint}</span></div><div className="welcome-figure"><div className="sun-glow"/><Penguin animationType="idle" className="penguin-hero" golden={allZonesDone} petDna={data.petDna} onPointerDown={resumeAudio} onClick={() => { resumeAudio(); playPenguinClick() }}/><div className="speech-bubble">{showCompletionMessage ? <>Отлично, {praiseName}!<span>Размялись</span></> : allZonesDone ? <>Все зоны размяты!<span>Отличный день</span></> : <>Пора потянуться?<span>Всего 3 минуты</span></>}</div><span className="sparkle sparkle-one">✳</span><span className="sparkle sparkle-two">✦</span></div></section>
        {!sceneMode && <button className="lite-water" onClick={registerWaterSip} aria-label={`Выпить воды: ${data.waterSips} глотков`}><img src={waterAsset} alt="Стакан воды с лимоном"/><span><b>Глоток воды</b><small>{data.waterSips} сегодня</small></span></button>}

        <section className="content-grid"><div className="card schedule-card"><div className="card-heading"><div><span className="section-kicker">НАПОМИНАНИЯ</span><h2>План на день</h2></div><span className="soft-tag"><span className="status-dot"/>{activeWindow ? 'День идёт' : 'Вне расписания'}</span></div><p className="card-subtitle">Выбери время для напоминаний.</p><div className="settings-row"><label className="time-control"><span>Начало</span><input aria-label="Начало активного окна" type="time" value={`${String(data.startHour).padStart(2, '0')}:00`} onChange={(e) => updateData('startHour', Number(e.target.value.slice(0, 2)))} /></label><span className="time-dash">—</span><label className="time-control"><span>Конец</span><input aria-label="Конец активного окна" type="time" value={`${String(data.endHour).padStart(2, '0')}:00`} onChange={(e) => updateData('endHour', Number(e.target.value.slice(0, 2)))} /></label><label className="interval-control"><span>Интервал</span><select aria-label="Интервал напоминаний" value={data.interval} onChange={(e) => updateData('interval', Number(e.target.value))}><option value="30">30 минут</option><option value="45">45 минут</option><option value="60">60 минут</option><option value="90">90 минут</option><option value="120">2 часа</option></select></label></div><div className="reminder-box"><div className="reminder-icon"><Timer size={19}/></div><div className="reminder-text"><b>{data.reminders ? (secondsUntil ? `Следующая пауза через ${Math.ceil(secondsUntil / 60)} мин` : 'Пора размяться') : 'Напоминания выключены'}</b><span>{data.reminders ? 'Если сейчас неудобно — отложи.' : 'Нажми на колокольчик, чтобы включить.'}</span></div><button className="text-button" onClick={() => updateData('nextAt', Date.now() + 15 * 60 * 1000)} disabled={!data.reminders}>Отложить 15 мин</button></div><div className="schedule-foot"><span><CalendarClock size={14}/> Напоминания работают, пока приложение открыто</span><span><Clock3 size={14}/>{data.interval} мин</span></div></div>

        <div className="card today-card"><div className="card-heading"><h2>Сегодня: {data.sessions} {warmupWord(data.sessions)}</h2><button className="round-link" onClick={() => setScreen('map')} aria-label="Открыть карту"><ChevronRight size={17}/></button></div><p className="stat-caption">{data.reminders ? `Следующая пауза: ${secondsUntil ? `через ${Math.ceil(secondsUntil / 60)} мин` : 'сейчас'}` : 'Напоминания выключены'}</p><div className="cloud-progress"><span>{cloudStatus === 'ready' ? `Облако подключено · ${displayName || 'Друг пингвина'}` : cloudStatus === 'connecting' || cloudStatus === 'loading' ? 'Подключаем облако…' : cloudStatus === 'local' ? 'Прогресс сохранён на устройстве' : 'Облако пока недоступно'}</span><button className="map-link" onClick={openProfile}>Сохранить прогресс в облако</button></div><button className="map-link" onClick={() => setScreen('map')}><Footprints size={15}/> Карта тела <ChevronRight size={14}/></button></div></section>

        <section className="bottom-note"><div className="note-icon">☁️</div><div><b>Разомнись в перерыве.</b><span>Пауза займёт три минуты.</span></div><div className="note-decoration">✧</div></section>
        <section className="card pingo-settings"><div className="card-heading"><div><span className="section-kicker">{locale.settings.toUpperCase()}</span><h2>{locale.mode}</h2></div></div><div className="mode-switch" role="group" aria-label={locale.mode}><button className={data.settings.mode === 'office' ? 'is-selected' : ''} onClick={() => updateSettings('mode', 'office')}>{locale.office}</button><button className={data.settings.mode === 'remote' ? 'is-selected' : ''} onClick={() => updateSettings('mode', 'remote')}>{locale.remote}</button></div><div className="pingo-options"><label>{locale.language}<select value={data.settings.lang} onChange={(event) => updateSettings('lang', event.target.value)}><option value="ru">RU</option><option value="en">EN</option></select></label><label>{locale.waterEnabled}<input type="checkbox" checked={data.settings.waterEnabled} onChange={(event) => updateSettings('waterEnabled', event.target.checked)}/></label><label>{locale.petName}<input value={data.petDna.petName} maxLength={24} onChange={(event) => setData((current) => ({ ...current, petDna: { ...current.petDna, petName: event.target.value } }))}/></label></div>{data.settings.waterEnabled && <button className="water-glass" onClick={registerWaterSip} aria-label={`${locale.waterTitle}: ${data.waterDate === today() ? data.waterSips : 0} ${locale.sips}`}><span className="water-icon">🥛</span><span><b>{locale.waterTitle}</b><small>{locale.waterHint}</small><small>{data.waterDate === today() ? data.waterSips : 0} {locale.sips}</small></span><span className="water-ripple">💧</span></button>}<div className="routine-buttons"><button onClick={() => startRoutine('morning')}>{locale.morning}<small>{locale.startRoutine}</small></button><button onClick={() => startRoutine('evening')}>{locale.evening}<small>{locale.startRoutine}</small></button></div></section>
      </motion.div>}

      {import.meta.env.DEV && screen === 'animations' && <motion.div key="animations" className="page animation-page" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
        <section className="animation-preview-sticky">
          <button className="back-button" onClick={() => setScreen('home')}><ChevronLeft size={17}/> На главную</button>
          <div className="animation-preview-card">
            <div className="animation-preview-figure"><Penguin animationType={debugExercise.animationType} className="animation-preview-penguin" petDna={data.petDna}/></div>
            <div className="animation-preview-copy">
              <span className="section-kicker">ПРОВЕРКА ДВИЖЕНИЙ · {debugExercise.zoneLabel.toUpperCase()}</span>
              <h1>{debugExercise.title}</h1>
              <code>{debugExercise.animationType}</code>
              <p>{debugExercise.instruction}</p>
            </div>
          </div>
        </section>
        <div className="animation-groups">
          {zones.map((zone) => <section className="animation-zone-group" key={zone.id}>
            <div className="animation-zone-heading"><h2>{zone.label}</h2><span>{exercises.filter((exercise) => exercise.zone === zone.id).length} упражнения</span></div>
            <div className="animation-exercise-list">
              {exercises.filter((exercise) => exercise.zone === zone.id).map((exercise) => <button className={`animation-exercise${debugExercise.id === exercise.id ? ' is-selected' : ''}`} key={exercise.id} onClick={() => setDebugExerciseId(exercise.id)}>
                <span><b>{exercise.title}</b><small>{exercise.animationType}</small></span><span className="animation-exercise-duration">{exercise.duration} сек</span>
              </button>)}
            </div>
          </section>)}
        </div>
      </motion.div>}

      {screen === 'active' && activeExercise && <motion.div key="active" className="page session-page" initial={{ opacity: 0, scale: .98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .98 }}><button className="back-button" onClick={() => { setSession(null); setScreen('home') }}><ChevronLeft size={17}/> На главную</button><section className="session-card"><div className="session-topline"><span className="soft-tag"><span className="status-dot"/> {session.some((item) => item.duration === 75) ? activeExercise.zoneLabel : 'Трёхминутка'}</span><span className="session-topline-right"><button className="icon-button sound-toggle" aria-label={soundOn ? 'Выключить звук' : 'Включить звук'} aria-pressed={soundOn} onClick={toggleSound}>{soundOn ? <Volume2 size={16}/> : <VolumeX size={16}/>}</button><span className="session-step">УПРАЖНЕНИЕ {completedZones.length + 1} ИЗ {completedZones.length + session.length}</span></span></div><div className="session-body"><div className="session-visual"><div className="timer-ring" style={{ '--progress': `${(remaining / (activeExercise.duration || 90)) * 360}deg` }}><div className="timer-inner"><span>{formatTime(remaining)}</span><small>осталось</small></div></div><Penguin animationType={activeExercise.animationType} className="penguin-session" golden={allZonesDone} petDna={data.petDna}/><span className="session-ground"/></div><div className="session-instructions"><span className="section-kicker">{activeExercise.zoneLabel.toUpperCase()}</span><h1>{activeExercise.title}</h1><p>{activeExercise.instruction}</p><div className="session-progress"><span className="done-segment"/><span className={session.length === 1 ? 'done-segment' : ''}/></div><div className="session-controls"><button className="primary-button control-pause" onClick={() => setPaused(!paused)}>{paused ? <Play size={17} fill="currentColor"/> : <Pause size={17} fill="currentColor"/>}{paused ? 'Продолжить' : 'Пауза'}</button><button className="replace-button" onClick={() => { const sameZone = exercises.filter((item) => item.zone === activeExercise.zone && item.id !== activeExercise.id); const replacement = sameZone[Math.floor(Math.random() * sameZone.length)]; setSession((items) => [replacement, ...items.slice(1)]); setRemaining(activeExercise.duration || 90) }}><RotateCcw size={15}/> Заменить</button><button className="skip-button" onClick={advanceExercise}><SkipForward size={15}/> Пропустить</button></div><span className="gentle-note session-note"><Heart size={13}/> Остановись, если появится боль.</span></div></div></section></motion.div>}

      {screen === 'reward' && <motion.div key="reward" className="page reward-page" initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}><section className="reward-card"><div className="reward-figure"><Medal className="reward-medal"/><Penguin animationType="idle" className="penguin-reward" golden/></div><span className="eyebrow"><Sparkles size={14}/> награда дня</span><h1>Поздравляем, {displayName || 'друг пингвина'}!</h1><p>Все 8 зон размяты за сегодня.</p><p className="reward-title">Награда — Золотая медаль дня</p><div className="reward-actions"><button className="primary-button" onClick={() => setScreen('map')}><Footprints size={16}/> Открыть карту тела</button><button className="text-button" onClick={() => setScreen('home')}>На главную</button></div></section></motion.div>}

      {screen === 'map' && <motion.div key="map" className="page map-page" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}><button className="back-button" onClick={() => setScreen('home')}><ChevronLeft size={17}/> На главную</button><section className="map-header"><div><span className="eyebrow"><Heart size={14}/> карта тела</span><h1>Что размяли сегодня</h1></div><div className="map-legend"><span><i className="legend-dot neutral"/> 0 раз</span><span><i className="legend-dot blue"/> 1 раз</span><span><i className="legend-dot amber"/> 2+ раза</span></div></section><section className="body-card"><div className="body-figure-wrap"><BodyMap golden={allZonesDone} counts={data.counts} activeZone={hoveredZone} onHover={setHoveredZone} onSelect={(id) => setSelectedZone(id)} petDna={data.petDna}/><div className="body-hint"><span>☝️</span> Нажми на любую зону, чтобы размять именно её</div></div><div className="zone-list">{zones.map((zone) => <button className={`zone-row${hoveredZone === zone.id ? ' is-active' : ''}`} key={zone.id} onMouseEnter={() => setHoveredZone(zone.id)} onMouseLeave={() => setHoveredZone(null)} onFocus={() => setHoveredZone(zone.id)} onBlur={() => setHoveredZone(null)} onClick={() => setSelectedZone(zone.id)}><span className="zone-color" style={{ background: (data.counts[zone.id] || 0) >= 2 ? '#F59E0B' : data.counts[zone.id] ? '#38BDF8' : '#e8edf0' }}/><span>{zone.label}</span><span className="zone-count">{data.counts[zone.id] || '—'}</span><ChevronRight size={15}/></button>)}</div></section><div className="map-footnote"><Sparkles size={15}/> Карта обновляется каждый день.</div></motion.div>}
    </AnimatePresence>

    <footer className="footer"><span>{locale.appName} (Pingo)</span><span>Разомнись и возвращайся к делам.</span></footer>

    <AnimatePresence>{settingsModal && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setSettingsModal(false) }}><motion.div className="zone-modal settings-modal" initial={{ y: 20, opacity: 0, scale: .97 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 12, opacity: 0 }} role="dialog" aria-modal="true" aria-labelledby="settings-modal-title"><button className="modal-close icon-button" onClick={() => setSettingsModal(false)} aria-label="Закрыть"><X size={18}/></button><div className="modal-icon"><Settings size={22}/></div><span className="section-kicker">ПИНГО</span><h2 id="settings-modal-title">Настройки</h2>
      <label className="setting-line">Напоминания <input type="checkbox" checked={data.reminders} onChange={(event) => updateData('reminders', event.target.checked)}/></label>
      <div className="settings-row modal-time-row"><label className="time-control"><span>Начало</span><input aria-label="Начало активного окна" type="time" value={`${String(data.startHour).padStart(2, '0')}:00`} onChange={(event) => updateData('startHour', Number(event.target.value.slice(0, 2)))}/></label><span className="time-dash">—</span><label className="time-control"><span>Конец</span><input aria-label="Конец активного окна" type="time" value={`${String(data.endHour).padStart(2, '0')}:00`} onChange={(event) => updateData('endHour', Number(event.target.value.slice(0, 2)))}/></label><label className="interval-control"><span>Интервал</span><select aria-label="Интервал напоминаний" value={data.interval} onChange={(event) => updateData('interval', Number(event.target.value))}><option value="30">30 минут</option><option value="45">45 минут</option><option value="60">60 минут</option><option value="90">90 минут</option><option value="120">2 часа</option></select></label></div>
      <span className="setting-label">Режим работы</span><div className="mode-switch"><button className={data.settings.mode === 'office' ? 'is-selected' : ''} onClick={() => updateSettings('mode', 'office')}>Офис</button><button className={data.settings.mode === 'remote' ? 'is-selected' : ''} onClick={() => updateSettings('mode', 'remote')}>Удалёнка</button></div>
      <div className="settings-fields"><label>Город для погоды<input value={data.settings.city} placeholder="Москва" onChange={(event) => updateSettings('city', event.target.value)}/></label><label>Имя Пинго<input value={data.petDna.petName} maxLength={24} onChange={(event) => setData((current) => ({ ...current, petDna: { ...current.petDna, petName: event.target.value } }))}/></label><label>Язык<select value={data.settings.lang} onChange={(event) => updateSettings('lang', event.target.value)}><option value="ru">Русский</option><option value="en">English</option></select></label><label className="setting-checkbox">Считать глотки воды<input type="checkbox" checked={data.settings.waterEnabled} onChange={(event) => updateSettings('waterEnabled', event.target.checked)}/></label><label>Палитра Пинго<select value={data.petDna.palette} onChange={(event) => setData((current) => ({ ...current, petDna: { ...current.petDna, palette: event.target.value } }))}>{petPalettes.map(([id, label]) => <option value={id} key={id}>{label}</option>)}</select></label><label>Аксессуар<select value={data.petDna.accessory} onChange={(event) => setData((current) => ({ ...current, petDna: { ...current.petDna, accessory: event.target.value } }))}><option value="none">Без аксессуара</option><option value="scarf">Шарф</option><option value="glasses">Очки</option><option value="headphones">Наушники</option></select></label></div>
      <div className="routine-buttons"><button onClick={() => { setSettingsModal(false); startRoutine('morning') }}>Утренний режим<small>Начать комплекс</small></button><button onClick={() => { setSettingsModal(false); startRoutine('evening') }}>Вечерний режим<small>Начать комплекс</small></button></div>
      <button className="text-button settings-dismiss" onClick={() => setSettingsModal(false)}>Готово</button></motion.div></motion.div>}</AnimatePresence>
    <AnimatePresence>{cloudModal && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setCloudModal(false) }}><motion.div className="zone-modal cloud-modal" initial={{ y: 20, opacity: 0, scale: .97 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 12, opacity: 0 }} role="dialog" aria-modal="true" aria-labelledby="cloud-modal-title"><button className="modal-close icon-button" onClick={() => setCloudModal(false)} aria-label="Закрыть"><X size={18}/></button><div className="modal-icon"><Heart size={22}/></div><span className="section-kicker">ПРОФИЛЬ</span><h2 id="cloud-modal-title">Профиль</h2><form className="display-name-form" onSubmit={saveDisplayName}><label className="cloud-email-label" htmlFor="display-name">Как к тебе обращаться?</label><input id="display-name" className="cloud-email-input" type="text" autoComplete="nickname" maxLength={40} placeholder="Друг пингвина" value={displayNameDraft} onChange={(event) => setDisplayNameDraft(event.target.value)}/><button className="primary-button modal-action" type="submit">Сохранить имя</button></form>{profileMessage && <p className="cloud-message" role="status">{profileMessage}</p>}<div className="profile-divider"/><span className="section-kicker">ЭЛЕКТРОННАЯ ПОЧТА</span><h3 className="cloud-section-title">{emailMode === 'link' ? 'Привязать email' : 'Войти по email'}</h3><p>{emailMode === 'link' ? 'Письмо поможет открыть этот прогресс на другом устройстве.' : 'Отправим ссылку для входа в аккаунт с сохранённой серией и наградами.'}</p><form onSubmit={submitCloudEmail}><label className="cloud-email-label" htmlFor="cloud-email">Электронная почта</label><input id="cloud-email" className="cloud-email-input" type="email" autoComplete="email" placeholder="name@example.com" value={cloudEmail} onChange={(event) => setCloudEmail(event.target.value)} required/><button className="primary-button modal-action" type="submit" disabled={emailBusy}>{emailBusy ? 'Отправляем…' : emailMode === 'link' ? 'Отправить письмо' : 'Получить ссылку для входа'}</button></form>{cloudMessage && <p className="cloud-message" role="status">{cloudMessage}</p>}<button className="cloud-mode-switch" onClick={() => { setEmailMode(emailMode === 'link' ? 'signin' : 'link'); setCloudMessage('') }}>{emailMode === 'link' ? 'Уже привязывали email? Войти по ссылке' : 'Нужно привязать текущий прогресс'}</button></motion.div></motion.div>}</AnimatePresence>
    <AnimatePresence>{selectedZone && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => { if (e.target === e.currentTarget) setSelectedZone(null) }}><motion.div className="zone-modal" initial={{ y: 20, opacity: 0, scale: .97 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 12, opacity: 0 }} role="dialog" aria-modal="true"><button className="modal-close icon-button" onClick={() => setSelectedZone(null)} aria-label="Закрыть"><X size={18}/></button><div className="modal-icon"><Hand size={22}/></div><span className="section-kicker">ЗОНА</span><h2>{zones.find((z) => z.id === selectedZone)?.label}</h2><p>Запустить разминку для этой зоны? Она займёт 3 минуты.</p><button className="primary-button modal-action" onClick={() => startSession(selectedZone)}><Play size={16} fill="currentColor"/> Поехали <span className="button-duration">3 мин</span></button></motion.div></motion.div>}</AnimatePresence>
    <AnimatePresence>{toast && <motion.div className="toast" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}><Check size={16}/>{toast}</motion.div>}</AnimatePresence>
  </main>
}

export default App
