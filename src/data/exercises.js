export const zones = [
  { id: 'neck', label: 'Шея', short: 'Шея', color: '#b8d9ed' },
  { id: 'eyes', label: 'Глаза', short: 'Глаза', color: '#a8cfe8' },
  { id: 'wrists', label: 'Кисти и пальцы', short: 'Кисти', color: '#b7d8ee' },
  { id: 'shoulders', label: 'Плечи', short: 'Плечи', color: '#a5cce6' },
  { id: 'chest', label: 'Грудной отдел', short: 'Грудь', color: '#b4d7ed' },
  { id: 'lower_back', label: 'Поясница', short: 'Поясница', color: '#a9d0e9' },
  { id: 'hips', label: 'Таз и ноги', short: 'Таз и ноги', color: '#badcee' },
  { id: 'feet', label: 'Стопы', short: 'Стопы', color: '#a8d1e9' },
]

const definitions = {
  neck: [
    ['Повороты головы', 'Медленно посмотрите вправо, затем влево. Плечи оставьте расслабленными.', 'neck_turn'],
    ['Мягкие кивки', 'Опустите подбородок и верните голову прямо, без усилия.', 'neck_nod'],
    ['Наклоны к плечу', 'Наклоните ухо к плечу, задержитесь на вдох и поменяйте сторону.', 'neck_tilt'],
    ['Вытяжение макушкой', 'Представьте, что макушку мягко тянут вверх. Подбородок параллелен полу.', 'neck_lengthen'],
    ['Полукруг подбородком', 'Опустите подбородок и плавно проведите им от одного плеча к другому.', 'neck_half_circle'],
  ],
  eyes: [
    ['Взгляд вдаль', 'Посмотрите на дальний предмет на несколько секунд, затем мягко моргните.', 'eyes_far_focus'],
    ['Близко и далеко', 'Переводите взгляд с пальца перед собой на предмет вдали.', 'eyes_focus_shift'],
    ['Восьмёрка глазами', 'Нарисуйте глазами небольшую горизонтальную восьмёрку.', 'eyes_infinity'],
    ['Взгляд по сторонам', 'Не двигая головой, посмотрите вправо, влево, вверх и вниз.', 'eyes_scan'],
    ['Тёплые ладони', 'Согрейте ладони и легко прикройте ими закрытые глаза, не надавливая.', 'eyes_palming'],
  ],
  wrists: [
    ['Круги кистями', 'Сделайте несколько медленных кругов кистями в обе стороны.', 'wrist_circle'],
    ['Волна кистями', 'Мягко согните кисти вверх и вниз, словно машете рукой.', 'wrist_wave'],
    ['Сжать и раскрыть', 'Сожмите пальцы в свободный кулак, затем широко раскройте ладонь.', 'finger_open_close'],
    ['Пальцы по очереди', 'По очереди коснитесь большим пальцем каждого пальца.', 'finger_tap'],
    ['Растяжка ладони', 'Вытяните руку и мягко потяните пальцы другой рукой на себя.', 'wrist_stretch'],
  ],
  shoulders: [
    ['Круги плечами', 'Поднимите плечи, отведите назад и опустите. Повторите плавно.', 'shoulder_roll'],
    ['Лопатки вместе', 'Сведите лопатки, не поднимая плеч, и мягко отпустите.', 'scapula_squeeze'],
    ['Плечи к ушам', 'Поднимите плечи к ушам, задержитесь и полностью расслабьте.', 'shoulder_shrug'],
    ['Локти назад', 'Согните руки и отведите локти назад, раскрывая переднюю часть плеч.', 'elbow_retract'],
    ['Плечо поперёк груди', 'Перенесите руку перед грудью и бережно прижмите другой рукой.', 'shoulder_cross_stretch'],
  ],
  chest: [
    ['Раскрыть грудь', 'Отведите локти назад, сведите лопатки и вернитесь в нейтральное положение.', 'chest_open'],
    ['Поворот грудного отдела', 'Сидя ровно, поверните корпус немного вправо, затем влево.', 'thoracic_twist'],
    ['Кошка сидя', 'На выдохе округлите верх спины, на вдохе мягко расправьтесь.', 'seated_cat_cow'],
    ['Локти вверх и вниз', 'Поставьте пальцы на плечи и медленно разведите локти, затем опустите.', 'elbow_wings'],
    ['Потянуться по диагонали', 'Поднимите одну руку по диагонали вверх, затем поменяйте сторону.', 'chest_diagonal_reach'],
  ],
  lower_back: [
    ['Таз вперёд и назад', 'Сидя, слегка наклоните таз вперёд и назад, сохраняя комфорт.', 'pelvic_tilt'],
    ['Наклон сидя', 'Немного наклонитесь вперёд от тазобедренных суставов и вернитесь.', 'seated_forward_fold'],
    ['Боковое вытяжение', 'Потянитесь одной рукой вверх и чуть в сторону, затем смените бок.', 'side_reach'],
    ['Колено к животу', 'Поднимите колено к себе, помогая руками, затем смените ногу.', 'knee_hug'],
    ['Мягкий поворот поясницы', 'Повернитесь всем корпусом немного в сторону, не пружиня.', 'lumbar_twist'],
  ],
  hips: [
    ['Подъём коленей сидя', 'По очереди поднимайте колени на небольшую высоту.', 'seated_march'],
    ['Разгибание ноги', 'Выпрямите одну ногу перед собой, задержитесь и опустите. Смените ногу.', 'leg_extension'],
    ['Колено наружу', 'Откройте согнутое колено в сторону и верните, затем смените ногу.', 'hip_open'],
    ['Сжать колени', 'Поставьте ладони снаружи колен и слегка надавите коленями наружу.', 'hip_isometric'],
    ['Круги коленом сидя', 'Сидя, нарисуйте коленом небольшой круг наружу и обратно.', 'seated_knee_circle'],
  ],
  feet: [
    ['Перекаты стоп', 'Поднимайте носки, затем пятки. Можно делать, не вставая.', 'foot_rock'],
    ['Круги стопой', 'Приподнимите стопу и нарисуйте носком круг в обе стороны.', 'ankle_circle'],
    ['Пальцы ног', 'Поднимите пальцы ног, опустите и мягко пошевелите ими.', 'toe_wiggle'],
    ['Пятка и носок', 'По очереди поставьте стопу на пятку и на носок.', 'heel_toe_tap'],
    ['Растянуть голеностоп', 'Вытяните носок от себя, затем потяните на себя. Повторите другой ногой.', 'ankle_flex'],
  ],
}

export const exercises = Object.entries(definitions).flatMap(([zone, items]) => items.map(([title, instruction, animationKey], index) => ({
  id: `${zone}-${index + 1}`, zone, zoneLabel: zones.find((item) => item.id === zone).label,
  title, instruction, duration: 90, modes: ['office', 'remote'], animationKey,
  animationType: ({ neck_turn: 'headTilt', neck_nod: 'headNod', shoulder_roll: 'flap', chest_open: 'openWings', seated_march: 'march', ankle_circle: 'toeCircle' })[animationKey] || 'idle',
})))

export const routines = {
  morning: { title: 'Утро: проснуться', exerciseIds: ['neck-4', 'shoulders-3', 'chest-5', 'hips-1'] },
  evening: { title: 'Вечер: выдохнуть', exerciseIds: ['eyes-5', 'shoulders-5', 'lower_back-3', 'wrists-5'] },
}

export function pickExercises(counts = {}, previousZones = [], history = [], mode = 'remote') {
  const recent = new Set(history.slice(-14))
  const eligible = exercises.filter((exercise) => exercise.modes.includes(mode))
  const availableZones = zones.filter(({ id }) => !previousZones.includes(id))
  const candidates = availableZones.length >= 2 ? availableZones : zones
  const selectedZones = [...candidates].sort((a, b) => (counts[a.id] || 0) - (counts[b.id] || 0)).slice(0, 2)
  return selectedZones.map((zone) => {
    const options = eligible.filter((item) => item.zone === zone.id)
    const fresh = options.filter((item) => !recent.has(item.id))
    const pool = fresh.length ? fresh : options
    return pool[Math.floor(Math.random() * pool.length)]
  })
}
