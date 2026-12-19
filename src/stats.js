import { day } from './storage.js'
export function summary(workouts, now = new Date()) {
  const history = Object.values(workouts).sort((a, b) => b.started - a.started)
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = day(new Date(now.getFullYear(), now.getMonth(), now.getDate() + i - 6))
    const matches = history.filter((w) => w.date === date)
    return { date, sessions: matches.length, reps: matches.reduce((n, w) => n + w.reps, 0) }
  })
  return {
    history,
    week,
    seconds: history.reduce((n, w) => n + w.seconds, 0),
    reps: history.reduce((n, w) => n + w.reps, 0),
    sessions: week.reduce((n, d) => n + d.sessions, 0),
    activeDays: week.filter((d) => d.sessions).length,
  }
}
