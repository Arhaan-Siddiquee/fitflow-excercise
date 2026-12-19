import Tracker from '../../ExerciseTracker'
import create from '../../../movement/Bicepcurl'
import original from '../../../movement/Squart'
const config = {
  create,
  original,
  title: 'Desk curls',
  gif: null,
  goal: 15,
  tips: ['Sit upright with both elbows visible', 'Curl both arms and extend slowly'],
  noPose: 'No pose detected. Keep both arms in view.',
}
export default function DeskCurls() {
  return <Tracker config={config} />
}
