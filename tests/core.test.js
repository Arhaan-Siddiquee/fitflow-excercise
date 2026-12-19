import assert from 'node:assert/strict'
import test from 'node:test'
import { setTimeout as wait } from 'node:timers/promises'
import { modelManager } from '../src/services/poseModelManager.js'
import { camera } from '../src/services/cameraManager.js'
import { calculateDailyTotals, calculateRecommendedMacros } from '../src/nutrition.js'
import { summary } from '../src/stats.js'
import squat from '../src/movement/Squart.js'
import curl from '../src/movement/Bicepcurl.js'
import push from '../src/movement/Pushup.js'
import pull from '../src/movement/Pullup.js'
import lunge from '../src/movement/Lunges.js'
import lift from '../src/movement/KneeLift.js'

test('quantity is scaled once and rounded only after summing', () => {
  const food = { quantity: 1.5, calories: 125, protein: 3.2, carbs: 8, fat: 2 }
  assert.deepEqual(calculateDailyTotals([{ foods: [food, food] }]), {
    calories: 375,
    protein: 10,
    carbs: 24,
    fat: 6,
  })
  const profile = Object.freeze({
    gender: 'male',
    age: 30,
    height: 175,
    weight: 70,
    activityLevel: 'moderate',
    goal: 'maintenance',
  })
  assert.equal(calculateRecommendedMacros(profile), 2556)
  assert.equal(calculateRecommendedMacros({ ...profile, manualCalorieGoal: 2222 }), 2222)
})
test('rolling days handle month boundaries and multiple sessions', () => {
  const s = summary(
    ['2026-02-28', '2026-02-28', '2026-03-01', '2026-02-21'].map((date, i) => ({
      date,
      started: i,
      reps: 2,
      seconds: 35,
    })),
    new Date(2026, 2, 1),
  )
  assert.deepEqual([s.sessions, s.activeDays, s.seconds, s.reps, s.week.at(-2).reps], [3, 2, 140, 8, 4])
})
test('one initialization, serialized handoff, release and idle disposal', async () => {
  let loads = 0,
    live = 0,
    disposed = 0
  const acquire = modelManager(async () => {
    loads++
    return {
      detector: {
        reset() {
          assert.equal(live, 0)
        },
        async estimatePoses() {
          live++
          await wait(10)
          live--
          return [1]
        },
        dispose() {
          disposed++
        },
      },
    }
  }, 10)
  const first = acquire()
  await first.ready
  const work = first.estimate()
  await wait(1)
  first.release()
  const second = acquire()
  await second.ready
  assert.equal(loads, 1)
  assert.deepEqual(await work, [1])
  assert.equal(await first.estimate(), undefined)
  second.release()
  await wait(30)
  assert.equal(disposed, 1)
})
test('failed initialization can retry', async () => {
  let attempts = 0
  const acquire = modelManager(async () => {
    if (!attempts++) throw Error('offline')
    return { detector: { reset() {}, dispose() {} } }
  }, 1)
  await assert.rejects(acquire().ready, /offline/)
  const lease = acquire()
  await lease.ready
  lease.release()
})
test('permission resolving after route change closes the stream', async () => {
  let stopped = false,
    grant
  const previous = Object.getOwnPropertyDescriptor(navigator, 'mediaDevices')
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: {
      getUserMedia: () =>
        new Promise((r) => {
          grant = r
        }),
    },
  })
  try {
    const video = {}
    const c = camera(video, 'user', () => {})
    await wait(0)
    c.stop()
    grant({
      getTracks: () => [
        {
          stop: () => {
            stopped = true
          },
        },
      ],
    })
    await c.ready
    assert.equal(stopped, true)
    assert.equal(video.srcObject, null)
  } finally {
    if (previous) Object.defineProperty(navigator, 'mediaDevices', previous)
    else delete navigator.mediaDevices
  }
})
function pose(joints, score = 1) {
  return {
    keypoints: ['left', 'right'].flatMap((side, i) =>
      Object.entries(joints).map(([joint, [x, y]]) => ({
        name: side + '_' + joint,
        x: x + i * 50,
        y: y + i,
        score,
      })),
    ),
  }
}
function run(factory, frames, mode) {
  let reps = 0
  const logic = factory({
    setFeedback() {},
    rep() {
      reps++
    },
    canvasRef: { current: { height: 480 } },
    mode,
  })
  for (const frame of frames) logic.count(frame)
  return reps
}
const up = pose({ shoulder: [0, 0], elbow: [0, 50], wrist: [0, 100] })
const flex = pose({ shoulder: [0, 0], elbow: [0, 50], wrist: [5, -10] })
const standing = pose({ hip: [0, 40], knee: [0, 200], ankle: [0, 300] })
const bottom = pose({ hip: [100, 190], knee: [0, 200], ankle: [0, 300] })
test('squat confidence, bottom hold and full return', () => {
  const weak = { keypoints: bottom.keypoints.map((k) => ({ ...k, score: 0.4 })) }
  assert.equal(run(squat, [weak, standing]), 0)
  assert.equal(run(squat, [bottom, bottom, standing, standing]), 1)
})
for (const [name, factory, down, straight] of [
  ['push-up', push, flex, up],
  ['lunge', lunge, bottom, standing],
]) {
  test(name + ' requires stable frames and blocks rapid double count', () => {
    assert.equal(run(factory, [down, down, straight, straight, straight]), 0)
    const cycle = [down, down, down, straight, straight, straight]
    assert.equal(run(factory, [...cycle, ...cycle]), 1)
  })
}
test('desk curl regression and original elbow cycle', () => {
  assert.equal(run(squat, [flex, up]), 0)
  assert.equal(run(curl, [flex, flex, up, up]), 1)
})
test('upper body wrist cycle preserves one count per return', () => {
  assert.equal(run(pull, [up, flex, flex, up, up]), 1)
})
for (const mode of ['Morning', 'HighKnees', 'Knee'])
  test(mode + ' isolated knee lift is missed by old squat algorithm', () => {
    const raised = structuredClone(standing)
    raised.keypoints.find((k) => k.name === 'left_knee').y -= 100
    raised.keypoints.find((k) => k.name === 'left_ankle').y -= 100
    const frames = [standing, raised, raised, standing]
    assert.equal(run(squat, frames), 0)
    assert.equal(run(lift, frames, mode), 1)
    assert.equal(run(lift, [standing, bottom, standing], mode), 0)
  })
