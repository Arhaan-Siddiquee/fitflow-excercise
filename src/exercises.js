export const upperBodyExercises = [
  { name: 'Pushup', path: '/upper-body/pushup' },
  { name: 'Pullup', path: '/upper-body/pullup' },
  { name: 'Shoulder Press', path: '/upper-body/shoulder-press' },
  { name: 'Bicep Curls', path: '/upper-body/bicep-curls' },
  { name: 'Front Raises', path: '/upper-body/front-raises' },
]

export const lowerBodyExercises = [
  { name: 'Squats', path: '/lower-body/squats' },
  { name: 'Morning march', path: '/lower-body/morning' },
  { name: 'Lunges', path: '/lower-body/lunges' },
  { name: 'High Knees', path: '/lower-body/highknees' },
]

export const deskExercises = [
  { name: 'Knee Raises', path: '/desk/knee' },
  { name: 'Curls', path: '/desk/curls' },
  { name: 'Hand Raises', path: '/desk/hand' },
]

export const exercises = [...upperBodyExercises, ...lowerBodyExercises, ...deskExercises]
