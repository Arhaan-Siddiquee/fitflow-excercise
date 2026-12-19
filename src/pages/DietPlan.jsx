import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  emptyMeals,
  calculateDailyTotals,
  calculateRecommendedMacros,
  generateMealRecommendations,
} from '../nutrition'
import { useData } from '../useData'
import { update, day } from '../storage'
const commonFoods = [
  { name: 'Chicken Breast (100g)', calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { name: 'Brown Rice (100g, cooked)', calories: 112, protein: 2.6, carbs: 23, fat: 0.9 },
  { name: 'Salmon (100g)', calories: 208, protein: 20, carbs: 0, fat: 13 },
  { name: 'Avocado (100g)', calories: 160, protein: 2, carbs: 9, fat: 15 },
  { name: 'Whole Eggs (1 large)', calories: 70, protein: 6, carbs: 0.6, fat: 5 },
  { name: 'Greek Yogurt (100g)', calories: 59, protein: 10, carbs: 3.6, fat: 0.4 },
  { name: 'Spinach (100g)', calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4 },
  { name: 'Banana (1 medium)', calories: 105, protein: 1.3, carbs: 27, fat: 0.4 },
  { name: 'Almonds (28g)', calories: 164, protein: 6, carbs: 6, fat: 14 },
  { name: 'Sweet Potato (100g)', calories: 86, protein: 1.6, carbs: 20, fat: 0.1 },
]

const DietPlan = () => {
  const { profile, days } = useData()
  const [selectedDate, setSelectedDate] = useState(() => new Date())
  const key = day(selectedDate)
  const meals = days[key]?.meals || emptyMeals
  const waterIntake = days[key]?.water || 0
  const dailyTotals = useMemo(() => calculateDailyTotals(meals), [meals])
  const userProfile = useMemo(
    () => ({ ...profile, calorieGoal: calculateRecommendedMacros(profile) }),
    [profile],
  )
  const recommendations = useMemo(
    () => generateMealRecommendations(userProfile, dailyTotals),
    [userProfile, dailyTotals],
  )
  function change(fn) {
    return update('days', (all) => ({ ...all, [key]: fn(all[key] || { meals: emptyMeals, water: 0 }) }))
  }
  function modify(id, fn) {
    return change((d) => ({ ...d, meals: d.meals.map((m) => (m.id === id ? fn(m) : m)) }))
  }
  function add(food) {
    const item = { ...food, id: crypto.randomUUID() }
    return modify(newFood.mealId, (m) => ({ ...m, foods: [...m.foods, item] }))
  }
  const handleDeleteFood = (meal, id) =>
    modify(meal, (m) => ({ ...m, foods: m.foods.filter((f) => f.id !== id) }))
  const toggleMealExpansion = (id) => modify(id, (m) => ({ ...m, expanded: !m.expanded }))
  const handleQuickAdd = async (food) => {
    if (pending) return
    setPending(true)
    if (await add({ ...food, quantity: 1 })) setShowQuickAdd(false)
    setPending(false)
  }
  const increaseWater = () => change((d) => ({ ...d, water: d.water + 250 }))
  const decreaseWater = () => change((d) => ({ ...d, water: Math.max(0, d.water - 250) }))
  function move(n) {
    setSelectedDate((prev) => new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + n, 12))
  }
  const [newFood, setNewFood] = useState({
    name: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    mealId: 'breakfast',
    quantity: 1,
  })

  const [pending, setPending] = useState(false)
  const [showQuickAdd, setShowQuickAdd] = useState(false)
  async function handleAddFood(e) {
    e.preventDefault()
    if (pending) return
    setPending(true)
    const ok = await add({
      name: newFood.name.trim(),
      ...Object.fromEntries(
        ['calories', 'protein', 'carbs', 'fat', 'quantity'].map((k) => [k, Number(newFood[k])]),
      ),
    })
    setPending(false)
    if (ok) setNewFood({ ...newFood, name: '', calories: '', protein: '', carbs: '', fat: '', quantity: 1 })
  }
  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500">
                FitFlow Nutrition
              </h1>
              <p className="text-gray-400">
                {profile.name
                  ? 'Track your meals and meet your fitness goals'
                  : 'Using sample profile values. Edit your profile to personalize targets.'}
              </p>
            </div>

            <div className="mt-4 md:mt-0 flex flex-col sm:flex-row gap-3">
              <Link to="/profile" className="px-4 py-2 bg-blue-600 rounded-lg">
                Edit Profile
              </Link>

              <div className="inline-flex text-sm rounded-md shadow-sm">
                <button
                  onClick={() => move(-1)}
                  className="px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded-l-lg border-r border-gray-600"
                >
                  ←
                </button>
                <button
                  onClick={() => setSelectedDate(new Date())}
                  title="Today"
                  className="px-3 py-2 bg-gray-700 font-medium"
                >
                  {formatDate(selectedDate)}
                </button>
                <button
                  onClick={() => move(+1)}
                  className="px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded-r-lg border-l border-gray-600"
                >
                  →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div>
            <div className="bg-gray-800 rounded-xl shadow-lg overflow-hidden mb-6">
              <div className="px-4 py-5 sm:p-6">
                <h2 className="text-xl font-bold mb-4">Daily Summary</h2>

                <div className="mb-6">
                  <div className="flex justify-between text-sm mb-1">
                    <span>Calories</span>
                    <span className="font-medium">
                      {dailyTotals.calories} / {userProfile.calorieGoal}
                    </span>
                  </div>
                  <div className="h-3 bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        dailyTotals.calories > userProfile.calorieGoal ? 'bg-red-500' : 'bg-green-500'
                      }`}
                      style={{
                        width: `${Math.min(100, (dailyTotals.calories / userProfile.calorieGoal) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1 mb-6">
                  <div>
                    <div className="text-center mb-1">
                      <span className="text-xs text-gray-400">Protein</span>
                    </div>
                    <div className="h-20 w-20 mx-auto relative">
                      <svg className="h-full w-full" viewBox="0 0 36 36">
                        <circle cx="18" cy="18" r="16" fill="none" stroke="#374151" strokeWidth="4" />
                        <circle
                          cx="18"
                          cy="18"
                          r="16"
                          fill="none"
                          stroke="#3B82F6"
                          strokeWidth="4"
                          strokeDasharray={`${Math.min(100, (dailyTotals.protein / ((userProfile.calorieGoal * 0.25) / 4)) * 100)} 100`}
                          strokeLinecap="round"
                          transform="rotate(-90 18 18)"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-sm font-bold">{dailyTotals.protein}g</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="text-center mb-1">
                      <span className="text-xs text-gray-400">Carbs</span>
                    </div>
                    <div className="h-20 w-20 mx-auto relative">
                      <svg className="h-full w-full" viewBox="0 0 36 36">
                        <circle cx="18" cy="18" r="16" fill="none" stroke="#374151" strokeWidth="4" />
                        <circle
                          cx="18"
                          cy="18"
                          r="16"
                          fill="none"
                          stroke="#10B981"
                          strokeWidth="4"
                          strokeDasharray={`${Math.min(100, (dailyTotals.carbs / ((userProfile.calorieGoal * 0.5) / 4)) * 100)} 100`}
                          strokeLinecap="round"
                          transform="rotate(-90 18 18)"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-sm font-bold">{dailyTotals.carbs}g</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="text-center mb-1">
                      <span className="text-xs text-gray-400">Fat</span>
                    </div>
                    <div className="h-20 w-20 mx-auto relative">
                      <svg className="h-full w-full" viewBox="0 0 36 36">
                        <circle cx="18" cy="18" r="16" fill="none" stroke="#374151" strokeWidth="4" />
                        <circle
                          cx="18"
                          cy="18"
                          r="16"
                          fill="none"
                          stroke="#F59E0B"
                          strokeWidth="4"
                          strokeDasharray={`${Math.min(100, (dailyTotals.fat / ((userProfile.calorieGoal * 0.25) / 9)) * 100)} 100`}
                          strokeLinecap="round"
                          transform="rotate(-90 18 18)"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-sm font-bold">{dailyTotals.fat}g</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mb-6">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-medium">Water Intake</h3>
                    <span className="text-sm text-gray-400">{waterIntake / 1000}L of 2.5L</span>
                  </div>

                  <div className="h-4 bg-gray-700 rounded-full overflow-hidden mb-2">
                    <div
                      className="h-full bg-blue-500 rounded-full"
                      style={{ width: `${Math.min(100, (waterIntake / 2500) * 100)}%` }}
                    />
                  </div>

                  <div className="flex justify-between">
                    <button
                      onClick={decreaseWater}
                      className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm"
                    >
                      - 250ml
                    </button>
                    <button
                      onClick={increaseWater}
                      className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-sm"
                    >
                      + 250ml
                    </button>
                  </div>
                </div>

                <div className="p-4 bg-gray-700 rounded-lg">
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-gray-400">Goal</span>
                    <span className="text-sm capitalize">{userProfile.goal.replace('-', ' ')}</span>
                  </div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-gray-400">Diet Type</span>
                    <span className="text-sm capitalize">{userProfile.dietType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-400">Daily Calories</span>
                    <span className="text-sm">{userProfile.calorieGoal} kcal</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-800 rounded-xl shadow-lg overflow-hidden">
              <div className="px-4 py-5 sm:p-6">
                <h2 className="text-xl font-bold mb-4">Recommendations</h2>

                <ul className="space-y-3">
                  {recommendations.map((recommendation, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-green-400 mr-2">•</span>
                      <span className="text-sm text-gray-300">{recommendation}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-gray-800 rounded-xl shadow-lg overflow-hidden mb-6">
              <div className="px-4 py-5 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
                  <h2 className="text-xl font-bold">Add Food</h2>

                  <div className="mt-2 sm:mt-0">
                    <button
                      onClick={() => setShowQuickAdd(!showQuickAdd)}
                      className="px-3 py-1 bg-green-600 hover:bg-green-700 rounded-lg text-sm font-medium transition-colors"
                    >
                      Quick Add Common Foods
                    </button>
                  </div>
                </div>

                {showQuickAdd && (
                  <div className="mb-4 p-3 bg-gray-700 rounded-lg max-h-60 overflow-y-auto">
                    <h3 className="font-medium mb-2">Common Foods</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {commonFoods.map((food, index) => (
                        <button
                          key={index}
                          onClick={() => handleQuickAdd(food)}
                          className="text-left p-2 hover:bg-gray-600 rounded transition-colors"
                        >
                          <div className="font-medium">{food.name}</div>
                          <div className="text-xs text-gray-400">
                            {food.calories} kcal | P: {food.protein}g | C: {food.carbs}g | F: {food.fat}g
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <form onSubmit={handleAddFood}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label htmlFor="food-name" className="block text-sm font-medium text-gray-400 mb-1">
                        Food Name
                      </label>
                      <input
                        type="text"
                        id="food-name"
                        pattern=".*\S.*"
                        maxLength="80"
                        value={newFood.name}
                        onChange={(e) => setNewFood({ ...newFood, name: e.target.value })}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g. Grilled Chicken Breast"
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="meal-id" className="block text-sm font-medium text-gray-400 mb-1">
                        Meal
                      </label>
                      <select
                        id="meal-id"
                        value={newFood.mealId}
                        onChange={(e) => setNewFood({ ...newFood, mealId: e.target.value })}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {meals.map((meal) => (
                          <option key={meal.id} value={meal.id}>
                            {meal.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-4">
                    <div>
                      <label htmlFor="calories" className="block text-sm font-medium text-gray-400 mb-1">
                        Calories
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100000"
                        step="any"
                        id="calories"
                        value={newFood.calories}
                        onChange={(e) => setNewFood({ ...newFood, calories: e.target.value })}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="kcal"
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="protein" className="block text-sm font-medium text-gray-400 mb-1">
                        Protein
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100000"
                        step="any"
                        id="protein"
                        value={newFood.protein}
                        onChange={(e) => setNewFood({ ...newFood, protein: e.target.value })}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="g"
                      />
                    </div>

                    <div>
                      <label htmlFor="carbs" className="block text-sm font-medium text-gray-400 mb-1">
                        Carbs
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100000"
                        step="any"
                        id="carbs"
                        value={newFood.carbs}
                        onChange={(e) => setNewFood({ ...newFood, carbs: e.target.value })}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="g"
                      />
                    </div>

                    <div>
                      <label htmlFor="fat" className="block text-sm font-medium text-gray-400 mb-1">
                        Fat
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100000"
                        step="any"
                        id="fat"
                        value={newFood.fat}
                        onChange={(e) => setNewFood({ ...newFood, fat: e.target.value })}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="g"
                      />
                    </div>

                    <div>
                      <label htmlFor="quantity" className="block text-sm font-medium text-gray-400 mb-1">
                        Quantity
                      </label>
                      <input
                        type="number"
                        id="quantity"
                        required
                        max="1000"
                        min="0.25"
                        step="0.25"
                        value={newFood.quantity}
                        onChange={(e) => setNewFood({ ...newFood, quantity: e.target.value })}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <button
                      type="submit"
                      disabled={pending}
                      className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium transition-colors"
                    >
                      Add Food
                    </button>
                  </div>
                </form>
              </div>
            </div>

            <div className="space-y-6">
              {meals.map((meal) => (
                <div key={meal.id} className="bg-gray-800 rounded-xl shadow-lg overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={meal.expanded}
                    className="w-full px-4 py-4 border-b border-gray-700 flex justify-between items-center cursor-pointer"
                    onClick={() => toggleMealExpansion(meal.id)}
                  >
                    <span className="text-lg font-bold">{meal.name}</span>
                    <div className="flex items-center gap-4">
                      <div className="text-sm font-medium">
                        {meal.foods.reduce((total, food) => total + food.calories * food.quantity, 0)} kcal
                      </div>
                      <svg
                        className={`h-5 w-5 transition-transform ${meal.expanded ? 'transform rotate-180' : ''}`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </div>
                  </button>
                  {meal.expanded && (
                    <div className="px-4 py-3">
                      {meal.foods.length === 0 ? (
                        <p className="text-sm text-gray-400 py-2">No foods added yet</p>
                      ) : (
                        <div className="space-y-3">
                          {meal.foods.map((food) => (
                            <div
                              key={food.id}
                              className="flex flex-wrap gap-2 break-all justify-between items-center p-2 hover:bg-gray-700 rounded-lg transition-colors"
                            >
                              <div>
                                <div className="font-medium">{food.name}</div>
                                <div className="text-xs text-gray-400">
                                  P: {food.protein * food.quantity}g | C: {food.carbs * food.quantity}g | F:{' '}
                                  {food.fat * food.quantity}g
                                </div>
                              </div>
                              <div className="flex items-center gap-4">
                                <span className="text-sm font-medium">
                                  {food.calories * food.quantity} kcal
                                </span>
                                <span className="text-sm text-gray-400">x{food.quantity}</span>
                                <button
                                  aria-label="Delete food"
                                  onClick={() => handleDeleteFood(meal.id, food.id)}
                                  className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                                >
                                  <svg
                                    className="h-5 w-5"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                    />
                                  </svg>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
export default DietPlan
