import { motion } from 'framer-motion'
import { MedalGraphic } from './Medal.jsx'

// Углы крыльев: у левого плюс = вверх/наружу, у правого минус = вверх/наружу.
// Все массивы внутри одного движения равны по длине (ключевые кадры по равным долям).
const motions = {
  // Взгляд через плечо: лицо уезжает вбок, голова чуть довернута
  headTilt: { duration: 3.4, head: [0, -8, 0, 8, 0], faceX: [0, -13, 0, 13, 0], leftPupilX: [0, -2.5, 0, 2.5, 0], rightPupilX: [0, -2.5, 0, 2.5, 0], torsoRotate: [0, -2, 0, 2, 0] },
  // Глубокие кивки
  headNod: { duration: 3.6, head: [0, 24, 0, -24, 0], headX: [0, 4, 0, -4, 0], headY: [0, 6, 2, 6, 0], faceY: [0, 2, 0, 2, 0], torsoRotate: [0, 2, 0, -2, 0] },
  // Плечи к ушам и резкий сброс
  flap: { duration: 2.6, leftWing: [0, 70, 130, 130, 0, 0, 0], rightWing: [0, -70, -130, -130, 0, 0, 0], torsoY: [0, -3, -6, -6, 1, 0, 0], headY: [0, 0, 3, 3, 0, 0, 0] },
  // Обнять себя: крылья сжимаются, спинка округляется, потом широко в стороны
  hug: { duration: 3, wingsFront: true, leftWing: [0, -45, -45, 40, 40, 0], rightWing: [0, 47, 47, -40, -40, 0], leftWingY: [0, -10, -10, 0, 0, 0], rightWingY: [0, -20, -20, 0, 0, 0], leftWingX: [0, 2, 2, 0, 0, 0], rightWingX: [0, -2, -2, 0, 0, 0], torsoScaleX: [1, .92, .92, 1.05, 1.05, 1], torsoRotate: [0, -3, -3, 0, 0, 0], head: [0, 8, 8, -4, -4, 0], headY: [0, 5, 5, -2, -2, 0] },
  // Крылья назад, грудка вперёд
  openWings: { duration: 2.8, leftWing: [0, 62, 70, 0], rightWing: [0, -62, -70, 0], torsoScaleX: [1, 1.08, 1.08, 1], torsoScaleY: [1, 1.05, 1.05, 1], torsoY: [0, -3, -3, 0], head: [0, -7, -7, 0] },
  // Тянемся вверх обоими крыльями
  reach: { duration: 3, leftWing: [0, 150, 160, 0], rightWing: [0, -150, -160, 0], torsoY: [0, -10, -10, 0], torsoScaleY: [1, 1.09, 1.09, 1], head: [0, -8, -8, 0] },
  // Округлить спину, потом прогнуться
  stretch: { duration: 3.2, torsoScaleY: [1, .91, 1, 1.05, 1], torsoRotate: [0, 4, 0, -2, 0], head: [0, 20, 0, -8, 0], headY: [0, 6, 0, -3, 0], leftWing: [0, 18, 0, 8, 0], rightWing: [0, -18, 0, -8, 0] },
  // Наклон вперёд
  bow: { duration: 4.4, torsoRotate: [0, 22, 22, 0, -22, -22, 0], torsoX: [0, 4, 4, 0, -4, -4, 0], torsoY: [0, 8, 8, 0, 8, 8, 0], torsoScaleY: [1, .93, .93, 1, .93, .93, 1], head: [0, 12, 12, 0, -12, -12, 0], leftWing: [0, -10, -10, 0, 22, 22, 0], rightWing: [0, -22, -22, 0, 10, 10, 0] },
  // Круг тазом: корпус описывает круг
  sway: { duration: 3.6, torsoX: [0, 13, 0, -13, 0], torsoY: [-5, 0, 5, 0, -5], torsoRotate: [0, 6, 0, -6, 0], head: [0, -6, 0, 6, 0], leftWing: [0, -10, 0, 12, 0], rightWing: [0, 12, 0, -10, 0] },
  // Шаги: лапки строго по очереди, вес на стоящую ногу
  march: { duration: 1.8, leftFootY: [0, -17, 0, 0, 0], leftFootRotate: [0, -14, 0, 0, 0], rightFootY: [0, 0, 0, -17, 0], rightFootRotate: [0, 0, 0, 14, 0], torsoX: [0, 7, 0, -7, 0], torsoRotate: [0, 4, 0, -4, 0], torsoY: [0, -3, 0, -3, 0], leftWing: [0, -10, 0, 22, 0], rightWing: [0, -22, 0, 10, 0] },
  // Приседание: корпус вниз, крылья вперёд-в стороны для баланса
  squat: { duration: 2.6, torsoY: [0, 15, 15, 0], torsoScaleY: [1, .88, .88, 1], torsoScaleX: [1, 1.05, 1.05, 1], leftWing: [0, 38, 38, 0], rightWing: [0, -38, -38, 0], head: [0, 4, 4, 0], leftFootRotate: [0, 6, 6, 0], rightFootRotate: [0, -6, -6, 0] },
  // Разгибание коленей: по очереди выбрасываем лапку вперёд-вверх
  kick: { duration: 3.4, leftFootY: [0, -20, -20, 0, 0, 0, 0, 0, 0], leftFootRotate: [0, -28, -28, 0, 0, 0, 0, 0, 0], rightFootY: [0, 0, 0, 0, 0, -20, -20, 0, 0], rightFootRotate: [0, 0, 0, 0, 0, 28, 28, 0, 0], torsoX: [0, 6, 6, 0, 0, -6, -6, 0, 0], torsoRotate: [0, -5, -5, 0, 0, 5, 5, 0, 0], leftWing: [0, 28, 28, 0, 0, 0, 0, 0, 0], rightWing: [0, 0, 0, 0, 0, -28, -28, 0, 0] },
  // Перекат: на носочки, потом с ребра на ребро
  roll: { duration: 3.2, leftFootY: [0, -9, -9, -9, 0], rightFootY: [0, -9, -9, -9, 0], leftFootRotate: [0, -18, -18, -18, 0], rightFootRotate: [0, 18, 18, 18, 0], torsoY: [0, -11, -11, -11, 0], torsoRotate: [0, 0, -14, 14, 0], torsoScaleY: [1, 1.05, 1.05, 1.05, 1], leftWing: [0, 45, 30, 60, 0], rightWing: [0, -45, -60, -30, 0] },
  // Круги носком: сначала левая, потом правая лапка
  toeCircle: { duration: 4, leftFootY: [0, -16, -16, -16, 0, 0, 0, 0, 0], leftFootX: [0, -9, 0, 9, 0, 0, 0, 0, 0], leftFootRotate: [0, -28, 0, 28, 0, 0, 0, 0, 0], rightFootY: [0, 0, 0, 0, 0, -16, -16, -16, 0], rightFootX: [0, 0, 0, 0, 0, 9, 0, -9, 0], rightFootRotate: [0, 0, 0, 0, 0, 28, 0, -28, 0], torsoX: [0, 6, 6, 6, 0, -6, -6, -6, 0], torsoRotate: [0, 3, 3, 3, 0, -3, -3, -3, 0], leftWing: [0, 12, 12, 12, 0, 20, 20, 20, 0], rightWing: [0, -20, -20, -20, 0, -12, -12, -12, 0] },
  // Тряска кончиками крыльев
  hands: { duration: 1, leftWing: [45, 62, 38, 64, 38, 62, 45], rightWing: [-45, -62, -38, -64, -38, -62, -45], torsoY: [0, -1, 0, -1, 0, -1, 0], head: [0, 2, -2, 2, -2, 2, 0] },
  // Глаза: сводим к клюву (косоглазие), потом вверх-вдаль
  blink: { duration: 5, blinkGap: 1.2, leftPupilX: [0, 3.5, 3.5, 0, 0, 0, 0], rightPupilX: [0, -3.5, -3.5, 0, 0, 0, 0], pupilsY: [0, 3, 3, -5, -5, 0, 0], head: [0, 0, 0, -6, -6, 0, 0], faceY: [0, 1, 1, -2, -2, 0, 0] },
  idle: { duration: 3.4, torsoScaleY: [1, 1.02, 1] },
}

const transition = (duration) => ({ duration, repeat: Infinity, ease: 'easeInOut' })
// Одно моргание — одна короткая кривая; между морганиями пауза (repeatDelay)
const BLINK = { duration: .16, ease: 'easeInOut' }
const EYES = [
  { id: 'l', cx: 91, dir: 1, pupil: 'leftPupilX' },
  { id: 'r', cx: 129, dir: -1, pupil: 'rightPupilX' },
]
const center = { transformBox: 'fill-box', transformOrigin: 'center' }

const SPARKLES = [
  { x: 28, y: 64, size: 7, delay: 0 },
  { x: 194, y: 52, size: 9, delay: .7 },
  { x: 22, y: 150, size: 6, delay: 1.3 },
  { x: 198, y: 142, size: 7, delay: 2 },
]
const sparklePath = (x, y, r) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`

export default function Penguin({ animationType = 'idle', className = '', children = null, golden = false, onClick, onPointerDown }) {
  const movement = motions[animationType] || motions.idle
  const duration = movement.duration || 2.8
  const t = transition(duration)
  const get = (key, fallback) => movement[key] ?? fallback

  const blinkTransition = { ...BLINK, repeat: Infinity, repeatDelay: get('blinkGap', 4.6), delay: 2 }

  const wingsFront = Boolean(movement.wingsFront)
  const wings = (
    <>
      <motion.g
        animate={{ rotate: get('leftWing', 0), x: get('leftWingX', 0), y: get('leftWingY', 0) }}
        style={{ transformOrigin: '84px 108px', transformBox: 'view-box' }}
        transition={t}
      >
        <path d="M84 94C66 92 46 108 42 134C40 154 43 172 49 182C53 187 58 185 61 180C72 164 82 148 96 122C100 110 98 96 84 94Z" fill="#2B3A4A" stroke="#4a5d70" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M48 150c4-9 10-17 18-23" fill="none" stroke="#435465" strokeWidth="3" strokeLinecap="round" opacity=".6" />
      </motion.g>
      <motion.g
        animate={{ rotate: get('rightWing', 0), x: get('rightWingX', 0), y: get('rightWingY', 0) }}
        style={{ transformOrigin: '136px 108px', transformBox: 'view-box' }}
        transition={t}
      >
        <path d="M136 94C154 92 174 108 178 134C180 154 177 172 171 182C167 187 162 185 159 180C148 164 138 148 124 122C120 110 122 96 136 94Z" fill="#2B3A4A" stroke="#4a5d70" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M172 150c-4-9-10-17-18-23" fill="none" stroke="#435465" strokeWidth="3" strokeLinecap="round" opacity=".6" />
      </motion.g>
    </>
  )

  return (
    <motion.svg
      className={className}
      viewBox="0 0 220 230"
      overflow="visible"
      role={onClick ? 'button' : 'img'}
      tabIndex={onClick ? 0 : undefined}
      aria-label="Милый пингвинёнок"
      onPointerDown={onPointerDown}
      onClick={onClick}
      onKeyDown={onClick ? (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onPointerDown?.(event)
          onClick(event)
        }
      } : undefined}
      style={onClick ? { cursor: 'pointer' } : undefined}
      animate={{ y: [0, -2, 0] }}
      transition={transition(duration)}
    >
      <defs>
        <filter id="penguin-shadow" x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur stdDeviation="4" /></filter>
        <radialGradient id="belly-glow" cx="45%" cy="30%" r="80%"><stop offset="0%" stopColor="#fffefb" /><stop offset="100%" stopColor="#FFFDF8" /></radialGradient>
        <radialGradient id="golden-halo" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#FFD27A" stopOpacity=".75" /><stop offset="55%" stopColor="#FFBE5C" stopOpacity=".32" /><stop offset="100%" stopColor="#FFB347" stopOpacity="0" /></radialGradient>
        {EYES.map((eye) => <clipPath id={`penguin-eye-clip-${eye.id}`} key={eye.id}><ellipse cx={eye.cx} cy="75" rx="12" ry="15" /></clipPath>)}
      </defs>

      {golden && <motion.circle
        cx="110" cy="122" r="104" fill="url(#golden-halo)"
        animate={{ opacity: [.75, 1, .75], scale: [1, 1.04, 1] }}
        style={center}
        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
      />}
      <ellipse cx="110" cy="212" rx="54" ry="8" fill="#526b7a" opacity=".17" filter="url(#penguin-shadow)" />

      <motion.g
        animate={{ x: get('torsoX', 0), y: get('torsoY', 0), rotate: get('torsoRotate', 0), scaleX: get('torsoScaleX', 1), scaleY: get('torsoScaleY', 1) }}
        style={{ transformOrigin: '110px 132px', transformBox: 'view-box' }}
        transition={t}
      >
      {!wingsFront && wings}

      <g>
        <path d="M110 57c-36 0-61 24-64 63-4 43 15 78 64 81 49-3 68-38 64-81-3-39-28-63-64-63Z" fill="#2B3A4A" />
        <path d="M110 103c-24 0-40 16-42 41-2 27 12 49 42 53 30-4 44-26 42-53-2-25-18-41-42-41Z" fill="url(#belly-glow)" />
      </g>

      {golden && <g>
        <path d="M82 110Q90 132 110 140Q130 132 138 110" fill="none" stroke="#E8B33C" strokeWidth="2" strokeLinecap="round" />
        <path d="M82 110Q90 132 110 140Q130 132 138 110" fill="none" stroke="#FFF3C4" strokeWidth="1" strokeDasharray="1.2 2.6" strokeLinecap="round" />
        <g transform="translate(110 157) scale(.92)"><MedalGraphic /></g>
      </g>}

      {wingsFront && wings}

      <motion.g
        animate={{ rotate: get('head', 0), x: get('headX', 0), y: get('headY', 0) }}
        style={{ transformOrigin: '110px 103px', transformBox: 'view-box' }}
        transition={t}
      >
        <path d="M110 22c-29 0-49 20-49 48 0 28 20 47 49 47s49-19 49-47c0-28-20-48-49-48Z" fill="#2B3A4A" />
        <g fill="#2B3A4A">
          <path d="M90 29c-4-10-1-18 5-24 7 8 8 15 5 23Z" />
          <path d="M103 24c-1-11 4-18 11-22 5 9 4 17-2 24Z" />
          <path d="M116 25c2-10 8-15 17-17 2 10-1 18-9 23Z" />
        </g>
        <motion.g animate={{ x: get('faceX', 0), y: get('faceY', 0) }} transition={t}>
          {EYES.map((eye) => (
            <motion.g
              key={eye.id}
              animate={{ scaleY: [1, .08, 1] }}
              style={center}
              transition={blinkTransition}
            >
              <ellipse cx={eye.cx} cy="75" rx="12" ry="15" fill="#fff" />
              <g clipPath={`url(#penguin-eye-clip-${eye.id})`}>
                <motion.g animate={{ x: get(eye.pupil, 0), y: get('pupilsY', 0) }} transition={t}>
                  <ellipse cx={eye.cx + 3 * eye.dir} cy="77" rx="7.5" ry="10" fill="#253746" />
                  <circle cx={eye.cx + 5 * eye.dir} cy="72" r="3.5" fill="#fff" />
                  <circle cx={eye.cx} cy="79" r="1.7" fill="#d8e9f4" />
                </motion.g>
              </g>
            </motion.g>
          ))}
          <ellipse cx="76" cy="93" rx="10" ry="6" fill="#FDA4AF" opacity=".82" />
          <ellipse cx="144" cy="93" rx="10" ry="6" fill="#FDA4AF" opacity=".82" />
          <path d="M99 91c0-7 5-12 11-12s11 5 11 12c0 6-5 10-11 10s-11-4-11-10Z" fill="#FB923C" />
          <path d="M103 88c2-2 4-3 7-3" fill="none" stroke="#ffd19a" strokeWidth="2" strokeLinecap="round" opacity=".8" />
        </motion.g>
      </motion.g>
      </motion.g>

      <motion.g
        animate={{ x: get('leftFootX', 0), y: get('leftFootY', 0), rotate: get('leftFootRotate', 0) }}
        style={{ transformOrigin: '82px 198px', transformBox: 'view-box' }}
        transition={t}
      >
        <path d="M76 190c-9 2-17 9-16 15 1 5 16 7 35 5 8-1 12-4 11-8-2-8-17-14-30-12Z" fill="#FB923C" />
        <path d="M68 204c8 2 18 2 27 0" fill="none" stroke="#f8b86b" strokeWidth="2" strokeLinecap="round" />
      </motion.g>
      <motion.g
        animate={{ x: get('rightFootX', 0), y: get('rightFootY', 0), rotate: get('rightFootRotate', 0) }}
        style={{ transformOrigin: '138px 198px', transformBox: 'view-box' }}
        transition={t}
      >
        <path d="M144 190c9 2 17 9 16 15-1 5-16 7-35 5-8-1-12-4-11-8 2-8 17-14 30-12Z" fill="#FB923C" />
        <path d="M152 204c-8 2-18 2-27 0" fill="none" stroke="#f8b86b" strokeWidth="2" strokeLinecap="round" />
      </motion.g>
      {golden && SPARKLES.map((sparkle) => (
        <motion.path
          key={sparkle.x}
          d={sparklePath(sparkle.x, sparkle.y, sparkle.size)}
          fill="#FFC857"
          animate={{ opacity: [.15, 1, .15], scale: [.6, 1.15, .6] }}
          style={center}
          transition={{ duration: 2.6, delay: sparkle.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
      {children}
    </motion.svg>
  )
}
