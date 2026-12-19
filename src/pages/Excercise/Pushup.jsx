import Tracker from '../ExerciseTracker'
import create from '../../movement/Pushup'
const config = {
  create,
  title: 'Push-ups',
  gif: 'pushup',
  goal: 20,
  tips: [
    'Face the camera from the side view',
    'Make sure your upper body is visible',
    'Keep your back straight during push-ups',
    'Go all the way down and all the way up',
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
export default function Pushup() {
  return <Tracker config={config} />
}
