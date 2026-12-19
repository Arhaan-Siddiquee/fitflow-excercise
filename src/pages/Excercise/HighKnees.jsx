import Tracker from '../ExerciseTracker'
import create from '../../movement/KneeLift'
import original from '../../movement/Squart'
const config = {
  create,
  original,
  title: 'High knees',
  gif: null,
  goal: 15,
  tips: ['Start standing with both legs visible', 'Alternate knees, lifting to hip height'],
  mode: 'HighKnees',
  noPose: 'No pose detected. Position camera to view at least your hips and knees.',
}
export default function HighKnees() {
  return <Tracker config={config} />
}
