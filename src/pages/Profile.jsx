import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../useData'
import { write } from '../storage'

export default function Profile() {
  const { profile, workouts } = useData()
  const sessions = Object.values(workouts)
  const badges = [
    sessions.length > 0 && 'First workout',
    sessions.length >= 10 && '10 sessions',
    sessions.reduce((n, w) => n + w.reps, 0) >= 100 && '100 reps',
  ].filter(Boolean)
  const [userProfile, setUserProfile] = useState(profile)
  const [message, status] = useState('')
  const navigate = useNavigate()
  async function saveProfile(e) {
    e.preventDefault()
    const name = userProfile.name.trim()
    if (!name) return status('Enter a display name.')
    status(
      (await write('profile', { ...userProfile, name }))
        ? 'Saved on this browser.'
        : 'Profile was not saved.',
    )
  }
  return (
    <div className="bg-gray-900 text-white p-4 min-h-screen">
      <section className="max-w-2xl mx-auto bg-gray-800 rounded-xl p-4">
        <h1 className="text-2xl font-bold px-6">Local profile</h1>
        <p className="px-6 text-gray-300">
          Review the starting values before saving. Data stays in this browser.
        </p>
        <form onChange={() => status('')} onSubmit={saveProfile} className="px-6 py-4">
          <div className="space-y-6">
            <label className="block">
              Display name
              <input
                className="block w-full p-2 bg-gray-700 rounded"
                required
                maxLength="60"
                value={userProfile.name}
                onChange={(e) => setUserProfile({ ...userProfile, name: e.target.value })}
              />
            </label>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Goal</label>
              <div className="grid sm:grid-cols-3 gap-3">
                {['weight-loss', 'maintenance', 'muscle-gain'].map((goal) => (
                  <label
                    key={goal}
                    className={`
                          flex items-center justify-center px-3 py-2 border rounded-lg cursor-pointer
                          ${
                            userProfile.goal === goal
                              ? 'bg-blue-600 border-blue-500'
                              : 'bg-gray-700 border-gray-600 hover:bg-gray-600'
                          }
                        `}
                  >
                    <input
                      type="radio"
                      name="goal"
                      value={goal}
                      checked={userProfile.goal === goal}
                      onChange={() => setUserProfile({ ...userProfile, goal })}
                      className="sr-only"
                    />
                    <span className="text-sm capitalize">{goal.replace('-', ' ')}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Diet Type</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {['balanced', 'keto', 'paleo', 'vegetarian', 'vegan'].map((dietType) => (
                  <label
                    key={dietType}
                    className={`
                          flex items-center justify-center px-3 py-2 border rounded-lg cursor-pointer
                          ${
                            userProfile.dietType === dietType
                              ? 'bg-blue-600 border-blue-500'
                              : 'bg-gray-700 border-gray-600 hover:bg-gray-600'
                          }
                        `}
                  >
                    <input
                      type="radio"
                      name="dietType"
                      value={dietType}
                      checked={userProfile.dietType === dietType}
                      onChange={() => setUserProfile({ ...userProfile, dietType })}
                      className="sr-only"
                    />
                    <span className="text-sm capitalize">{dietType}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="weight" className="block text-sm font-medium text-gray-400 mb-1">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  id="weight"
                  required
                  step="0.1"
                  min="30"
                  max="300"
                  value={userProfile.weight}
                  onChange={(e) => setUserProfile({ ...userProfile, weight: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label htmlFor="height" className="block text-sm font-medium text-gray-400 mb-1">
                  Height (cm)
                </label>
                <input
                  type="number"
                  id="height"
                  required
                  step="0.1"
                  min="100"
                  max="250"
                  value={userProfile.height}
                  onChange={(e) => setUserProfile({ ...userProfile, height: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label htmlFor="age" className="block text-sm font-medium text-gray-400 mb-1">
                  Age
                </label>
                <input
                  type="number"
                  id="age"
                  required
                  min="12"
                  max="120"
                  value={userProfile.age}
                  onChange={(e) => setUserProfile({ ...userProfile, age: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Gender</label>
                <div className="grid grid-cols-2 gap-3">
                  {['male', 'female'].map((gender) => (
                    <label
                      key={gender}
                      className={`
                            flex items-center justify-center px-3 py-2 border rounded-lg cursor-pointer
                            ${
                              userProfile.gender === gender
                                ? 'bg-blue-600 border-blue-500'
                                : 'bg-gray-700 border-gray-600 hover:bg-gray-600'
                            }
                          `}
                    >
                      <input
                        type="radio"
                        name="gender"
                        value={gender}
                        checked={userProfile.gender === gender}
                        onChange={() => setUserProfile({ ...userProfile, gender })}
                        className="sr-only"
                      />
                      <span className="text-sm capitalize">{gender}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Activity Level</label>
              <select
                aria-label="Activity level"
                value={userProfile.activityLevel}
                onChange={(e) => setUserProfile({ ...userProfile, activityLevel: e.target.value })}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="sedentary">Sedentary (little or no exercise)</option>
                <option value="light">Light (exercise 1-3 times/week)</option>
                <option value="moderate">Moderate (exercise 3-5 times/week)</option>
                <option value="active">Active (exercise 6-7 times/week)</option>
                <option value="very-active">Very Active (exercise & physical job)</option>
              </select>
            </div>

            <div>
              <label htmlFor="manual-calories" className="block text-sm font-medium text-gray-400 mb-1">
                Manual Calorie Goal Override (optional)
              </label>
              <input
                type="number"
                id="manual-calories"
                min="1"
                max="20000"
                placeholder="Leave empty for automatic calculation"
                value={userProfile.manualCalorieGoal || ''}
                onChange={(e) => {
                  const value = e.target.value
                  setUserProfile({
                    ...userProfile,
                    manualCalorieGoal: value ? Number(value) : null,
                  })
                }}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('/diet-plan')}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg font-medium text-sm transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium text-sm transition-colors"
            >
              Save Changes
            </button>
          </div>
        </form>
        <p role="status" className="px-6">
          {message}
        </p>
        <section className="px-6 py-4">
          <h2 className="text-xl font-bold">Earned badges</h2>
          {badges.length ? (
            badges.map((b) => (
              <span className="inline-block p-2 mt-2 mr-2 bg-teal-800 rounded" key={b}>
                {b}
              </span>
            ))
          ) : (
            <p>Save your first session to earn a badge.</p>
          )}
        </section>
      </section>
    </div>
  )
}
