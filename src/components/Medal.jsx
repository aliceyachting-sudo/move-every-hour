import { motion } from 'framer-motion'

const RAYS = Array.from({ length: 8 }, (_, i) => i * 45)

// Сама медаль в собственных координатах: центр в (0, 0), радиус диска 15, петелька сверху на (0, -17).
export function MedalGraphic() {
  return (
    <g>
      <defs>
        <radialGradient id="medal-gold" cx="40%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#FFF0B8" />
          <stop offset="45%" stopColor="#F7C04A" />
          <stop offset="100%" stopColor="#D9941F" />
        </radialGradient>
        <radialGradient id="medal-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFD56B" stopOpacity=".85" />
          <stop offset="100%" stopColor="#FFD56B" stopOpacity="0" />
        </radialGradient>
      </defs>
      <motion.circle
        r="24" fill="url(#medal-glow)"
        animate={{ opacity: [.55, 1, .55] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <circle cy="-17" r="2.4" fill="none" stroke="#D9941F" strokeWidth="1.2" />
      <circle r="15" fill="url(#medal-gold)" stroke="#C98A1B" strokeWidth="1.2" />
      <circle r="11.5" fill="none" stroke="#FFF3C4" strokeWidth=".8" opacity=".85" />
      {RAYS.map((angle) => <path key={angle} d="M0 -9.4V-6.8" stroke="#FFF6D2" strokeWidth="1.3" strokeLinecap="round" transform={`rotate(${angle})`} />)}
      <circle r="4.2" fill="#FFE08A" stroke="#D99A25" strokeWidth=".8" />
      <path d="M-10.5 -5.5A12 12 0 0 1 -3.5 -11.2" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity=".75" />
    </g>
  )
}

// Крупная медаль для экрана награды
export default function Medal({ className = '' }) {
  return (
    <svg className={className} viewBox="-26 -34 52 62" role="img" aria-label="Золотая медаль дня">
      <path d="M-15 -34L0 -17L15 -34" fill="none" stroke="#E8B33C" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <MedalGraphic />
    </svg>
  )
}
