import { MessageCircle, Activity, Timer, Dumbbell, CalendarDays } from 'lucide-react'
const icons = [Dumbbell, Activity, Timer, CalendarDays]
import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useData, useOnline } from '../useData'
import { day, update, remove, write } from '../storage'
import { summary } from '../stats'
import { exercises } from '../exercises'
import { calculateDailyTotals } from '../nutrition'
const duration = (n) => Math.floor(n / 60) + 'm ' + (n % 60) + 's'
const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('overview')
  const [isChatbotOpen, chat] = useState(false)
  const [message, status] = useState('')
  const online = useOnline()
  const { profile, workouts, goals, plans, days } = useData()
  const today = day()
  const { week, history, reps, seconds, activeDays, sessions } = useMemo(
    () => summary(workouts, new Date(today + 'T12:00:00')),
    [workouts, today],
  )
  const max = Math.max(1, ...week.map((d) => d.reps))
  const upcoming = Object.values(plans).sort((a, b) => a.date.localeCompare(b.date))
  const stats = [
    { name: 'Workouts', value: history.length, change: sessions + ' in the last 7 days' },
    { name: 'Total reps', value: reps, change: 'All saved sessions' },
    { name: 'Workout time', value: duration(seconds), change: 'All saved sessions' },
    { name: 'Active days', value: activeDays + ' / 7', change: 'Last 7 days' },
  ]
  function plan(e) {
    e.preventDefault()
    const { date, path } = Object.fromEntries(new FormData(e.currentTarget))
    const id = date + path
    return update('plans', (items) => ({ ...items, [id]: { date, path, id } }))
  }
  async function target(e) {
    e.preventDefault()
    const target = Number(e.currentTarget.elements.target.value)
    status((await write('goals', { target })) ? 'Goal saved.' : 'Could not save goal.')
  }
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 bg-gray-50 min-h-screen">
      <div className="mb-10">
        <h1 className="text-4xl font-bold text-gray-900">
          {profile.name ? `Welcome back, ${profile.name}` : 'Your dashboard'}
        </h1>
        <p className="mt-3 text-lg text-gray-600">Review your sessions, set goals and plan your week.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4 mb-10">
        {stats.map((stat, i) => {
          const Icon = icons[i]
          return (
            <div
              key={stat.name}
              className="bg-white border-black border overflow-hidden shadow-lg rounded-2xl transition-all duration-300 hover:shadow-xl hover:translate-y-[-4px]"
            >
              <div className="p-4 sm:p-6">
                <Icon size={21} className="mb-5 text-teal-300" />
                <dt className="text-sm font-medium text-gray-500 truncate">{stat.name}</dt>
                <dd className="mt-2 text-3xl font-bold text-gray-900">{stat.value}</dd>
                <dd className="mt-2 text-sm text-[#abd9ff] font-medium">{stat.change}</dd>
              </div>
            </div>
          )
        })}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-8">
        <nav className="-mb-px flex space-x-4 sm:space-x-8">
          {['overview', 'activities', 'goals'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`${
                activeTab === tab
                  ? 'border-[#abd9ff] text-[#abd9ff]'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm uppercase tracking-wide transition-all duration-200`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>
      </div>

      <div className="grid gap-6 md:grid-cols-2 [&>section]:bg-white [&>section]:shadow-md [&>section]:rounded-2xl [&>section]:p-5 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mb-4">
        {activeTab === 'overview' && (
          <section>
            <h2>Reps over the last 7 days</h2>
            {activeDays ? (
              <div className="flex gap-1 items-end text-center">
                {week.map((d) => (
                  <div key={d.date} className="flex-1 text-xs">
                    {d.reps}
                    <div
                      className="mx-auto w-2/3 bg-teal-500 rounded-t mt-1 mb-2"
                      style={{ height: (120 * d.reps) / max }}
                    />
                    {d.date.slice(5)}
                  </div>
                ))}
              </div>
            ) : (
              <p>No workouts in the last seven days.</p>
            )}
            <Link to="/diet-plan" className="block mt-6 text-teal-700">
              {days[today]
                ? 'Today · ' +
                  calculateDailyTotals(days[today].meals).calories +
                  ' kcal · ' +
                  days[today].water +
                  ' ml'
                : 'Log meals and water'}
            </Link>
          </section>
        )}
        {activeTab !== 'goals' && (
          <section>
            <h2>{activeTab === 'overview' ? 'Recent activity' : 'All activities'}</h2>
            {!history.length && <p>Save a workout to see it here.</p>}
            {history.slice(0, activeTab === 'overview' ? 4 : undefined).map((w) => (
              <div key={w.id} className="border-b py-3">
                <b>{w.title}</b> · {w.date}
                <p>
                  {w.reps} reps · {duration(w.seconds)}
                </p>
                {activeTab === 'activities' && (
                  <details>
                    <summary className="cursor-pointer text-teal-700">Edit session</summary>
                    <form
                      className="flex gap-2 flex-wrap items-end py-2"
                      onSubmit={(e) => {
                        e.preventDefault()
                        const form = new FormData(e.currentTarget)
                        update('workouts', (all) => ({
                          ...all,
                          [w.id]: {
                            ...w,
                            reps: Number(form.get('reps')),
                            seconds: Number(form.get('seconds')),
                          },
                        }))
                      }}
                    >
                      {['reps', 'seconds'].map((k) => (
                        <label key={k}>
                          {k}
                          <input
                            className="block border w-24 p-1"
                            type="number"
                            min={k === 'reps' ? 1 : 0}
                            max="999999"
                            name={k}
                            required
                            defaultValue={w[k]}
                          />
                        </label>
                      ))}
                      <button className="p-1 text-teal-800">Save edits</button>
                      <button
                        type="button"
                        className="text-red-700 p-1"
                        onClick={() => remove('workouts', w.id)}
                      >
                        Delete session
                      </button>
                    </form>
                  </details>
                )}
              </div>
            ))}
          </section>
        )}
        {activeTab === 'goals' && (
          <section>
            <h2>Workout goal</h2>
            {goals.target ? (
              <>
                <p>
                  {sessions} of {goals.target} sessions in the last 7 days
                </p>
                <progress
                  value={Math.min(sessions, goals.target)}
                  max={goals.target}
                  className="w-full accent-teal-500"
                />
                <button
                  className="text-red-700"
                  onClick={() => {
                    remove('goals', 'target')
                    status('')
                  }}
                >
                  Remove goal
                </button>
              </>
            ) : (
              <p>No goal set yet.</p>
            )}
            <form className="grid gap-3 mt-4" onSubmit={target}>
              <label>
                Sessions per 7 days
                <input
                  name="target"
                  type="number"
                  min="1"
                  max="100"
                  required
                  defaultValue={goals.target}
                  className="block border p-2 w-full"
                />
              </label>
              <button className="p-2 rounded-lg bg-teal-700 text-white">Save goal</button>
            </form>
            <p role="status">{message}</p>
          </section>
        )}
        {activeTab !== 'activities' && (
          <section>
            <h2>Upcoming workouts</h2>
            {!upcoming.length && <p>No workouts scheduled.</p>}
            {upcoming.map((p) => (
              <div key={p.id} className="flex justify-between py-2">
                <Link className="text-teal-700" to={p.path}>
                  {p.date}
                  {p.date < today ? ' · past due ' : ' · '}
                  {exercises.find((x) => x.path === p.path)?.name}
                </Link>
                <button onClick={() => remove('plans', p.id)}>Remove</button>
              </div>
            ))}
            <form className="grid gap-3 mt-4" onSubmit={plan}>
              <select aria-label="Exercise" className="p-2 border rounded-lg" name="path">
                {exercises.map((x) => (
                  <option key={x.path} value={x.path}>
                    {x.name}
                  </option>
                ))}
              </select>
              <input
                aria-label="Workout date"
                className="border rounded-lg p-2"
                name="date"
                type="date"
                required
                min={today}
                defaultValue={today}
              />
              <button className="rounded-lg bg-teal-700 text-white p-2">Schedule workout</button>
            </form>
          </section>
        )}
      </div>
      <div className="my-8 text-center">
        <Link to="/workout" className="bg-teal-700 text-white rounded-full py-3 px-6">
          Start New Workout
        </Link>
      </div>
      {isChatbotOpen ? (
        <div className="fixed inset-0 bg-black/50 grid place-items-center z-50">
          <div className="rounded-xl bg-white p-4 w-[min(95vw,400px)]">
            <button className="block mb-2 font-bold" onClick={() => chat(false)}>
              Close chat
            </button>
            {online ? (
              <iframe
                className="w-full h-[60vh]"
                src="https://www.chatbase.co/chatbot-iframe/iodQ0y8agMsYm2oO6BbK6"
                title="Chatbot"
              />
            ) : (
              <p>Chat needs internet.</p>
            )}
            <Link className="text-teal-700" onClick={() => chat(false)} to="/tutorials">
              Chat unavailable? Browse local tutorials
            </Link>
          </div>
        </div>
      ) : (
        <button
          aria-label="Open chat"
          onClick={() => chat(true)}
          className="fixed bottom-5 right-5 bg-black text-white rounded-full p-4 shadow-lg"
        >
          <MessageCircle />
        </button>
      )}
    </div>
  )
}
export default Dashboard
