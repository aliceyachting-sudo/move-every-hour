export const zones = [
  { id: 'neck', label: 'Шея', short: 'Шея', color: '#b8d9ed' },
  { id: 'shoulders', label: 'Плечи и лопатки', short: 'Плечи', color: '#a8cfe8' },
  { id: 'chest', label: 'Грудной отдел', short: 'Грудь', color: '#b7d8ee' },
  { id: 'lower_back', label: 'Поясница', short: 'Поясница', color: '#a5cce6' },
  { id: 'hips', label: 'Таз', short: 'Таз', color: '#b4d7ed' },
  { id: 'knees', label: 'Колени', short: 'Колени', color: '#a9d0e9' },
  { id: 'feet', label: 'Стопы', short: 'Стопы', color: '#badcee' },
  { id: 'hands_eyes', label: 'Кисти и глаза', short: 'Кисти и глаза', color: '#a8d1e9' },
]

export const exercises = [
  { id: 'neck-1', zone: 'neck', zoneLabel: 'Шея', title: 'Повороты головы', instruction: 'Посмотрите вправо, затем влево. Плечи не поднимайте.', duration: 90, animationType: 'headTilt', mode: 'anywhere' },
  { id: 'neck-2', zone: 'neck', zoneLabel: 'Шея', title: 'Кивки', instruction: 'Опустите подбородок и верните голову прямо. Повторяйте без усилия.', duration: 90, animationType: 'headNod', mode: 'anywhere' },
  { id: 'shoulders-1', zone: 'shoulders', zoneLabel: 'Плечи и лопатки', title: 'Круги плечами', instruction: 'Поднимите плечи, отведите назад и опустите. Повторяйте в своём темпе.', duration: 90, animationType: 'flap', mode: 'anywhere' },
  { id: 'shoulders-2', zone: 'shoulders', zoneLabel: 'Плечи и лопатки', title: 'Обнять себя', instruction: 'Обхватите себя за плечи и округлите спину. Затем разведите руки в стороны.', duration: 90, animationType: 'hug', mode: 'anywhere' },
  { id: 'chest-1', zone: 'chest', zoneLabel: 'Грудной отдел', title: 'Раскрыть грудь', instruction: 'Отведите локти назад и сведите лопатки. Вернитесь в исходное положение.', duration: 90, animationType: 'openWings', mode: 'anywhere' },
  { id: 'chest-2', zone: 'chest', zoneLabel: 'Грудной отдел', title: 'Потянуться вверх', instruction: 'Поднимите руки над головой, потянитесь и опустите их.', duration: 90, animationType: 'reach', mode: 'anywhere' },
  { id: 'back-1', zone: 'lower_back', zoneLabel: 'Поясница', title: 'Округлить спину', instruction: 'Сидя или стоя, округлите спину. Затем расправьте её и посмотрите прямо.', duration: 90, animationType: 'stretch', mode: 'anywhere' },
  { id: 'back-2', zone: 'lower_back', zoneLabel: 'Поясница', title: 'Наклон вперёд', instruction: 'Наклонитесь вперёд, оставив руки свободными. Медленно выпрямитесь.', duration: 90, animationType: 'bow', mode: 'anywhere' },
  { id: 'hips-1', zone: 'hips', zoneLabel: 'Таз', title: 'Круги тазом', instruction: 'Поставьте стопы на пол и опишите тазом небольшой круг. Смените направление.', duration: 90, animationType: 'sway', mode: 'anywhere' },
  { id: 'hips-2', zone: 'hips', zoneLabel: 'Таз', title: 'Шаги на месте', instruction: 'По очереди поднимайте стопы. Это упражнение можно делать сидя.', duration: 90, animationType: 'march', mode: 'anywhere' },
  { id: 'knees-1', zone: 'knees', zoneLabel: 'Колени', title: 'Неглубокие приседания', instruction: 'Слегка согните колени и выпрямитесь. При необходимости держитесь за опору.', duration: 90, animationType: 'squat', mode: 'anywhere' },
  { id: 'knees-2', zone: 'knees', zoneLabel: 'Колени', title: 'Разгибание коленей', instruction: 'Сидя, по очереди выпрямляйте ноги и опускайте стопы на пол.', duration: 90, animationType: 'kick', mode: 'anywhere' },
  { id: 'feet-1', zone: 'feet', zoneLabel: 'Стопы', title: 'Перекаты стоп', instruction: 'Перекатитесь с пяток на носки и обратно. Сидя, поднимайте и опускайте пятки.', duration: 90, animationType: 'roll', mode: 'anywhere' },
  { id: 'feet-2', zone: 'feet', zoneLabel: 'Стопы', title: 'Круги стопой', instruction: 'Приподнимите стопу и нарисуйте носком круг. Повторите в другую сторону и смените ногу.', duration: 90, animationType: 'toeCircle', mode: 'anywhere' },
  { id: 'hands-1', zone: 'hands_eyes', zoneLabel: 'Кисти и глаза', title: 'Размять кисти', instruction: 'Встряхните кистями, сожмите и разожмите пальцы. Затем посмотрите вдаль.', duration: 90, animationType: 'hands', mode: 'anywhere' },
  { id: 'hands-2', zone: 'hands_eyes', zoneLabel: 'Кисти и глаза', title: 'Перевести взгляд', instruction: 'Посмотрите на близкий предмет, затем вдаль. Вращайте кистями в удобном темпе.', duration: 90, animationType: 'blink', mode: 'anywhere' },
]

export function pickExercises(counts = {}, previousZones = []) {
  const excluded = new Set(previousZones)
  const available = zones.filter((zone) => !excluded.has(zone.id))
  const candidates = available.length >= 2 ? available : zones
  const selectedZones = [...candidates]
    .sort((a, b) => (counts[a.id] || 0) - (counts[b.id] || 0) || a.id.localeCompare(b.id))
    .slice(0, 2)
  return selectedZones.map((zone) => {
    const options = exercises.filter((exercise) => exercise.zone === zone.id)
    return options[Math.floor(Math.random() * options.length)]
  })
}
