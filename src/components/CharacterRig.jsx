import { motion } from 'framer-motion'
import { MedalGraphic } from './Medal.jsx'
import penguinSvg from '../assets/svg/pingo.svg?raw'
import scarfAsset from '../assets/svg/acc-scarf.svg?url'
import glassesAsset from '../assets/svg/acc-glasses.svg?url'
import headphonesAsset from '../assets/svg/cc-headphones.svg?url'

const paths = [...penguinSvg.matchAll(/<path\b[^>]*\/>/g)].map(([path]) => path)
const palettes = {
  classic: { body: '#333948', shade: '#51586A', belly: '#FEFEFE', beak: '#FE9A38' },
  ocean: { body: '#28637A', shade: '#488BA0', belly: '#F5FBFA', beak: '#F2A34A' },
  berry: { body: '#70465F', shade: '#A46D88', belly: '#FFF8F8', beak: '#F09A72' },
  mint: { body: '#386B5B', shade: '#679B82', belly: '#F6FBF5', beak: '#E8A24F' },
  sunset: { body: '#80523F', shade: '#B47B5D', belly: '#FFF9F1', beak: '#F19A45' },
}

function renderPaths(indices, palette) {
  const markup = indices.map((index) => {
    let path = paths[index] || ''
    if ([0, 2, 14, 16].includes(index)) path = path.replace(/fill="#[0-9A-Fa-f]+"/, `fill="${palette.body}"`)
    if ([13, 15, 17].includes(index)) path = path.replace(/fill="#[0-9A-Fa-f]+"/, `fill="${palette.shade}"`)
    if (index === 1) path = path.replace(/fill="#[0-9A-Fa-f]+"/, `fill="${palette.belly}"`)
    if (index === 9) path = path.replace(/fill="#[0-9A-Fa-f]+"/, `fill="${palette.beak}"`)
    return path
  }).join('')
  return { __html: markup }
}

const rigGroup = (indices, palette) => <g dangerouslySetInnerHTML={renderPaths(indices, palette)} />

export const petPalettes = [
  ['classic', 'Классический'], ['ocean', 'Океан'], ['berry', 'Ягодный'], ['mint', 'Мятный'], ['sunset', 'Закат'],
]

export default function CharacterRig({ movement, animationType, className = '', children, golden = false, petDna = {}, onClick, onPointerDown }) {
  const palette = palettes[petDna.palette] || palettes.classic
  const get = (key, fallback) => movement[key] ?? fallback
  const duration = movement.duration || 2.8
  const transition = { duration, repeat: Infinity, ease: 'easeInOut' }
  const centers = { transformBox: 'view-box' }
  const accessory = petDna.accessory
  const wings = <>
    <motion.g className="wing-left" animate={{ rotate: get('leftWing', 0), x: get('leftWingX', 0), y: get('leftWingY', 0) }} style={{ transformOrigin: '406px 500px', ...centers }} transition={transition}>{rigGroup([16, 17], palette)}</motion.g>
    <motion.g className="wing-right" animate={{ rotate: get('rightWing', 0), x: get('rightWingX', 0), y: get('rightWingY', 0) }} style={{ transformOrigin: '618px 500px', ...centers }} transition={transition}>{rigGroup([14, 15], palette)}</motion.g>
  </>

  return <motion.svg className={className} viewBox="200 50 624 900" overflow="visible" role={onClick ? 'button' : 'img'} tabIndex={onClick ? 0 : undefined} aria-label={`${petDna.petName || 'Пинго'} — ${animationType || 'idle'}`} onPointerDown={onPointerDown} onClick={onClick} onKeyDown={onClick ? (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onPointerDown?.(event); onClick(event) } } : undefined} style={{ cursor: onClick ? 'pointer' : undefined, '--pingo-body': palette.body, '--pingo-belly': palette.belly, '--pingo-beak': palette.beak }} animate={{ y: [0, -8, 0] }} transition={transition}>
    <defs>
      <filter id="pingo-shadow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="17" /></filter>
      <radialGradient id="pingo-halo"><stop offset="0%" stopColor="#FFD27A" stopOpacity=".72"/><stop offset="100%" stopColor="#FFB347" stopOpacity="0"/></radialGradient>
    </defs>
    {golden && <motion.ellipse cx="512" cy="565" rx="490" ry="490" fill="url(#pingo-halo)" animate={{ opacity: [.65, 1, .65], scale: [1, 1.035, 1] }} style={centers} transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }} />}
    <ellipse cx="512" cy="918" rx="250" ry="37" fill="#526b7a" opacity=".17" filter="url(#pingo-shadow)" />
    {!movement.wingsFront && wings}
    <motion.g className="torso" animate={{ x: get('torsoX', 0), y: get('torsoY', 0), rotate: get('torsoRotate', 0), scaleX: get('torsoScaleX', 1), scaleY: get('torsoScaleY', 1) }} style={{ transformOrigin: '512px 660px', ...centers }} transition={transition}>{rigGroup([0, 1], palette)}{golden && <g transform="translate(512 650) scale(3.8)"><MedalGraphic/></g>}</motion.g>
    {movement.wingsFront && wings}
    <motion.g className="head" animate={{ x: get('headX', 0), y: get('headY', 0), rotate: get('head', 0) }} style={{ transformOrigin: '512px 486px', ...centers }} transition={transition}>
      {rigGroup([2, 13], palette)}
      <motion.g animate={{ x: get('faceX', 0), y: get('faceY', 0) }} transition={transition}>
        {[{ white: 6, pupil: 7, shine: 8, x: 418, key: 'leftPupilX' }, { white: 3, pupil: 4, shine: 5, x: 568, key: 'rightPupilX' }].map((eye) => <motion.g key={eye.key} animate={{ scaleY: [1, .08, 1] }} style={{ transformOrigin: `${eye.x}px 350px`, ...centers }} transition={{ duration: .16, repeat: Infinity, repeatDelay: get('blinkGap', 4.6), delay: 2, ease: 'easeInOut' }}>{rigGroup([eye.white], palette)}<motion.g animate={{ x: get(eye.key, 0), y: get('pupilsY', 0) }} style={{ transformOrigin: `${eye.x}px 350px`, ...centers }} transition={transition}>{rigGroup([eye.pupil, eye.shine], palette)}</motion.g></motion.g>)}
        {rigGroup([9, 10, 11, 12], palette)}
      </motion.g>
      {accessory === 'glasses' && <image href={glassesAsset} x="320" y="270" width="385" height="290" preserveAspectRatio="xMidYMid meet" />}
      {accessory === 'headphones' && <image href={headphonesAsset} x="245" y="70" width="530" height="515" preserveAspectRatio="xMidYMid meet" />}
    </motion.g>
    <motion.g className="leg-left" animate={{ x: get('leftFootX', 0), y: get('leftFootY', 0), rotate: get('leftFootRotate', 0) }} style={{ transformOrigin: '407px 827px', ...centers }} transition={transition}>{rigGroup([18, 19], palette)}</motion.g>
    <motion.g className="leg-right" animate={{ x: get('rightFootX', 0), y: get('rightFootY', 0), rotate: get('rightFootRotate', 0) }} style={{ transformOrigin: '625px 827px', ...centers }} transition={transition}>{rigGroup([20, 21], palette)}</motion.g>
    {accessory === 'scarf' && <image href={scarfAsset} x="275" y="405" width="470" height="440" preserveAspectRatio="xMidYMid meet" pointerEvents="none" />}
    {golden && <g fill="#FFC857"><path d="M190 245q8 20 25 25-17 5-25 25-5-20-24-25 19-5 24-25Z"/><path d="M830 300q6 16 20 20-14 4-20 20-4-16-19-20 15-4 19-20Z"/></g>}
    {children}
  </motion.svg>
}
