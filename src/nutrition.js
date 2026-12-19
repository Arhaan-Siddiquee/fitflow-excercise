export const emptyMeals = [
  { id: 'breakfast', name: 'Breakfast', foods: [], expanded: true },
  { id: 'lunch', name: 'Lunch', foods: [], expanded: true },
  { id: 'dinner', name: 'Dinner', foods: [], expanded: true },
  { id: 'snacks', name: 'Snacks', foods: [], expanded: true },
]
export const calculateDailyTotals = (meals) => {
  const totals = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
  }

  meals.forEach((meal) => {
    meal.foods.forEach((food) => {
      totals.calories += food.calories * food.quantity
      totals.protein += food.protein * food.quantity
      totals.carbs += food.carbs * food.quantity
      totals.fat += food.fat * food.quantity
    })
  })

  return {
    calories: Math.round(totals.calories),
    protein: Math.round(totals.protein),
    carbs: Math.round(totals.carbs),
    fat: Math.round(totals.fat),
  }
}

export const calculateRecommendedMacros = (userProfile) => {
  let bmr
  if (userProfile.gender === 'male') {
    bmr = 10 * userProfile.weight + 6.25 * userProfile.height - 5 * userProfile.age + 5
  } else {
    bmr = 10 * userProfile.weight + 6.25 * userProfile.height - 5 * userProfile.age - 161
  }

  const activityMultipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    'very-active': 1.9,
  }

  const tdee = bmr * activityMultipliers[userProfile.activityLevel]

  let calorieGoal
  if (userProfile.goal === 'weight-loss') {
    calorieGoal = tdee - 500
  } else if (userProfile.goal === 'muscle-gain') {
    calorieGoal = tdee + 300
  } else {
    calorieGoal = tdee
  }
  return userProfile.manualCalorieGoal || Math.max(1, Math.round(calorieGoal))
}
export const generateMealRecommendations = (userProfile, dailyTotals) => {
  let recommendations = []

  if (userProfile.dietType === 'balanced') {
    if (userProfile.goal === 'weight-loss') {
      recommendations = [
        'Focus on lean proteins and vegetables',
        'Limit processed foods and added sugars',
        'Include healthy fats in moderation',
        'Aim for 25-30% of calories from protein',
        'Stay hydrated with at least 2L of water daily',
      ]
    } else if (userProfile.goal === 'muscle-gain') {
      recommendations = [
        'Increase protein intake to 1.6-2.2g per kg of bodyweight',
        'Include carbs around workouts for energy',
        "Don't skimp on healthy fats for hormone production",
        'Space protein intake evenly throughout the day',
        'Consider a post-workout shake with protein and carbs',
      ]
    } else {
      recommendations = [
        'Maintain balanced macronutrient ratio (40% carbs, 30% protein, 30% fat)',
        'Focus on whole, nutrient-dense foods',
        'Include a variety of colorful fruits and vegetables',
        'Stay consistent with meal timing',
        'Adjust intake based on training days vs rest days',
      ]
    }
  } else if (userProfile.dietType === 'paleo') {
    recommendations = [
      'Build meals around a variety of vegetables and protein sources',
      'Log fruit, nuts and cooking oils with their serving sizes',
    ]
  } else if (userProfile.dietType === 'keto') {
    recommendations = [
      'Keep carbs under 50g daily, ideally 20-30g',
      'Get 70-80% of calories from healthy fats',
      'Moderate protein intake (around 20% of calories)',

      'Focus on avocados, olive oil, nuts, and fatty fish',
    ]
  } else if (userProfile.dietType === 'vegetarian' || userProfile.dietType === 'vegan') {
    recommendations = [
      'Combine plant proteins for complete amino acid profiles',
      'Include legumes, tofu, tempeh, and seitan as protein sources',
      'Consider B12, iron, zinc, and omega-3 supplements',
      'Focus on whole grains for complete nutrition',
      'Include plenty of nuts and seeds for healthy fats',
    ]
  }

  if (dailyTotals.protein < userProfile.weight * 1.6 && userProfile.goal === 'muscle-gain') {
    recommendations.unshift("⚠️ You're currently under your protein target for muscle gain")
  }

  if (dailyTotals.calories > userProfile.calorieGoal && userProfile.goal === 'weight-loss') {
    recommendations.unshift("⚠️ You've exceeded your calorie target for weight loss")
  }

  return recommendations
}
