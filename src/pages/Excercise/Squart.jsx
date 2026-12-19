import Tracker from '../ExerciseTracker'
import create from '../../movement/Squart'
const config = {
  create,
  title: 'Squats',
  gif: 'squat',
  goal: 15,
  tips: [
    'Position camera to see your lower body',
    'Feet shoulder-width apart',
    'Keep chest up and back straight',
    'Knees should track over toes',
    'Lower until thighs are parallel to ground',
    'Keep weight in heels',
    'Keep knees behind toes',
  ],
  noPose: 'No pose detected. Position camera to view at least your hips and knees.',
  guide: [
    'Stand with feet slightly wider than hip-width apart',
    'Toes slightly turned out, weight in heels',
    'Keep your chest up and shoulders back',
    'Engage your core throughout the movement',
    'Push hips back and down as if sitting in a chair',
    'Lower until thighs are at least parallel to floor',
    "Keep knees in line with toes (don't collapse inward)",
    'Push through heels to return to standing position',
  ],
}
export default function Squart() {
  return <Tracker config={config} />
}
