import Tracker from '../ExerciseTracker'
import create from '../../movement/Bicepcurl'
const config = {
  create,
  title: 'Bicep curls',
  gif: 'bicep',
  goal: 20,
  tips: [
    'Face the camera from the front view',
    'Keep your elbows close to your body',
    'Use controlled movements',
    'Fully extend your arms at the bottom',
    'Maintain a steady pace',
  ],
  noPose: 'No pose detected. Make sure your body is visible.',
  guide: [
    'If tracking is inaccurate, try better lighting',
    'Make sure your full arms are visible in the frame',
    'Front view works best for bicep curls',
    'Use a steady pace for best tracking results',
    'If the model fails to load, use the manual counting mode',
  ],
}
export default function Bicepcurl() {
  return <Tracker config={config} />
}
