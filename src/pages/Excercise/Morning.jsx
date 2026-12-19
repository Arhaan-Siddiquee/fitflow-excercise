import Tracker from '../ExerciseTracker'
import create from '../../movement/KneeLift'
import original from '../../movement/Squart'
const config = {
  create,
  original,
  title: 'Morning march',
  gif: null,
  goal: 15,
  tips: ['Start standing with both legs visible', 'March in place and lift one knee at a time'],
  mode: 'Morning',
  noPose: 'No pose detected. Position camera to view at least your hips and knees.',
}
export default function Morning() {
  return <Tracker config={config} />
}
