import type { FormData } from "@/components/diet-form"

export function calculateTargets(formData: FormData | null) {
  if (!formData) return { calories: 2000, protein: 120, carbs: 250, fat: 55 }

  const weight = parseFloat(formData.weight) || 70
  const height = parseFloat(formData.height) || 170
  const age = parseInt(formData.age) || 25
  const isMale = formData.gender === "male"

  // 1. Calories burned at rest (Mifflin–St Jeor formula)
  const bmr = isMale
    ? 10 * weight + 6.25 * height - 5 * age + 5
    : 10 * weight + 6.25 * height - 5 * age - 161

  // 2. Adjust for activity level
  const activity =
    formData.activityLevel === "high" ? 1.725 :
    formData.activityLevel === "moderate" ? 1.55 : 1.2
  let calories = bmr * activity

  // 3. Adjust for goal
  if (formData.goal === "fat-loss") calories *= 0.8
  else if (formData.goal === "muscle-gain") calories *= 1.15

  // 4. Split calories into macros (grams)
  const protein = weight * (formData.goal === "muscle-gain" ? 2.2 : 1.6)
  const fat = (calories * 0.25) / 9
  const carbs = Math.max(0, (calories - protein * 4 - fat * 9) / 4)

  return {
    calories: Math.round(calories),
    protein: Math.round(protein),
    carbs: Math.round(carbs),
    fat: Math.round(fat),
  }
}