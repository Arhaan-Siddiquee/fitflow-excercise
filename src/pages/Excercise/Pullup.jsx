import Tracker from '../ExerciseTracker'
import create from '../../movement/Pullup'
const config = {
  create,
  title: 'Pull-up',
  gif: 'pullup',
  goal: 20,
  tips: [
    'Face the camera from the side view',
    'Make sure your upper body is visible',
    'Pull yourself up until your chin is above the bar',
    'Lower yourself fully before the next rep',
    'Maintain a steady pace',
  ],
  noPose: 'No pose detected. Make sure your body is visible.',
  guide: [
    'If tracking is inaccurate, try better lighting',
    "Make sure you're visible in the frame",
    'Side view works best for exercise detection',
    'Move slower for better tracking',
    'Stay in frame throughout the entire exercise',
  ],
}
export default function Pullup() {
  return <Tracker config={config} />
}
