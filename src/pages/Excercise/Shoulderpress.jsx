import Tracker from '../ExerciseTracker'
import create from '../../movement/Pullup'
const config = {
  create,
  title: 'Shoulder press',
  gif: 'shoulder',
  goal: 20,
  tips: ['Keep both wrists and shoulders visible', 'Press overhead, then lower under control'],
  noPose: 'No pose detected. Make sure your body is visible.',
}
export default function Shoulderpress() {
  return <Tracker config={config} />
}
