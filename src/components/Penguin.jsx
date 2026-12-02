import CharacterRig from './CharacterRig.jsx'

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

export default function Penguin({ animationType = 'idle', className = '', children = null, golden = false, petDna, onClick, onPointerDown }) {
  return <CharacterRig animationType={animationType} movement={motions[animationType] || motions.idle} className={className} golden={golden} petDna={petDna} onClick={onClick} onPointerDown={onPointerDown}>{children}</CharacterRig>
}
