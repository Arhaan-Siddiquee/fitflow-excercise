import Tracker from '../../ExerciseTracker'
import create from '../../../movement/KneeLift'
import original from '../../../movement/Squart'
const config = {
  create,
  original,
  title: 'Seated knee raises',
  gif: null,
  goal: 15,
  tips: ['Start seated with feet down', 'Lift one knee at a time and return it to rest'],
  mode: 'Knee',
  noPose: 'No pose detected. Position camera to view at least your hips and knees.',
}
export default function Knee() {
  return <Tracker config={config} />
}
