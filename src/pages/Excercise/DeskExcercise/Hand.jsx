import Tracker from '../../ExerciseTracker'
import create from '../../../movement/Pullup'
const config = {
  create,
  title: 'Hand raises',
  gif: null,
  goal: 20,
  tips: ['Keep shoulders, elbows and wrists visible', 'Raise both hands, then lower under control'],
  noPose: 'No pose detected. Make sure your body is visible.',
}
export default function Hand() {
  return <Tracker config={config} />
}
