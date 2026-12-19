import Tracker from '../ExerciseTracker'
import create from '../../movement/Pullup'
const config = {
  create,
  title: 'Front raises',
  gif: 'front',
  goal: 20,
  tips: ['Face the camera with both arms visible', 'Raise both arms to shoulder level and slowly lower'],
  noPose: 'No pose detected. Make sure your body is visible.',
}
export default function Frontraises() {
  return <Tracker config={config} />
}
