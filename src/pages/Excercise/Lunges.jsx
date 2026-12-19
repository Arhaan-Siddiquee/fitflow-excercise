import Tracker from '../ExerciseTracker'
import create from '../../movement/Lunges'
const config = {
  create,
  title: 'Lunges',
  gif: 'lunges',
  goal: 20,
  tips: [
    'Face the camera from the side view',
    'Make sure your lower body is visible',
    'Keep your back straight during Lunges',
    'Aim for 90 degree knee bend at bottom position',
    'Keep weight in your heels',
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
export default function Lunges() {
  return <Tracker config={config} />
}
