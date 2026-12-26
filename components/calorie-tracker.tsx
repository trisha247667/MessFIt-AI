"use client"

import { INDIAN_FOOD_DATABASE } from "@/lib/foods"

import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import {
  ArrowLeft,
  Search,
  Plus,
  Minus,
  Flame,
  Beef,
  Wheat,
  Droplet,
  Trash2,
  Clock,
  Sun,
  Utensils,
  Coffee,
  Moon,
  Target,
  TrendingUp,
  TrendingDown,
  Check
} from "lucide-react"

interface CalorieTrackerProps {
  onBack: () => void
  targetCalories?: number
  targetProtein?: number
  targetCarbs?: number
  targetFat?: number
}

interface FoodItem {
  id: string
  name: string
  calories: number
  protein: number
  carbs: number
  fat: number
  serving: string
  category: "breakfast" | "lunch" | "dinner" | "snack"
}

interface TrackedFood extends FoodItem {
  quantity: number
  time: string
}

export function CalorieTracker({ onBack, targetCalories = 2000, targetProtein = 120, targetCarbs = 250, targetFat = 55 }: CalorieTrackerProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [trackedFoods, setTrackedFoods] = useState<TrackedFood[]>([])
  const [selectedMeal, setSelectedMeal] = useState<"breakfast" | "lunch" | "dinner" | "snack">("breakfast")
  const [showAddedAnimation, setShowAddedAnimation] = useState<string | null>(null)

  const meals = [
    { id: "breakfast" as const, label: "Breakfast", icon: Sun, time: "7:00 - 10:00 AM" },
    { id: "lunch" as const, label: "Lunch", icon: Utensils, time: "12:00 - 2:00 PM" },
    { id: "snack" as const, label: "Snacks", icon: Coffee, time: "4:00 - 6:00 PM" },
    { id: "dinner" as const, label: "Dinner", icon: Moon, time: "7:00 - 9:00 PM" },
  ]

  // Filter foods based on search
  const filteredFoods = useMemo(() => {
    if (!searchQuery.trim()) return []
    const query = searchQuery.toLowerCase()
    return INDIAN_FOOD_DATABASE.filter(food => 
      food.name.toLowerCase().includes(query)
    ).slice(0, 10)
  }, [searchQuery])

  // Calculate totals
  const totals = useMemo(() => {
    return trackedFoods.reduce((acc, food) => ({
      calories: acc.calories + (food.calories * food.quantity),
      protein: acc.protein + (food.protein * food.quantity),
      carbs: acc.carbs + (food.carbs * food.quantity),
      fat: acc.fat + (food.fat * food.quantity),
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 })
  }, [trackedFoods])

  // Get foods by meal
  const getFoodsByMeal = (meal: "breakfast" | "lunch" | "dinner" | "snack") => {
    return trackedFoods.filter(f => f.category === meal)
  }

  // Add food to tracker
  const addFood = (food: Omit<FoodItem, "id" | "category">) => {
    const newFood: TrackedFood = {
      ...food,
      id: `${Date.now()}-${Math.random()}`,
      category: selectedMeal,
      quantity: 1,
      time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
    }
    setTrackedFoods(prev => [...prev, newFood])
    setShowAddedAnimation(newFood.id)
    setTimeout(() => setShowAddedAnimation(null), 1000)
    setSearchQuery("")
  }

  // Update quantity
  const updateQuantity = (id: string, delta: number) => {
    setTrackedFoods(prev => prev.map(food => {
      if (food.id === id) {
        const newQty = Math.max(0.5, food.quantity + delta)
        return { ...food, quantity: newQty }
      }
      return food
    }))
  }

  // Remove food
  const removeFood = (id: string) => {
    setTrackedFoods(prev => prev.filter(f => f.id !== id))
  }

  const calorieProgress = Math.min((totals.calories / targetCalories) * 100, 100)
  const proteinProgress = Math.min((totals.protein / targetProtein) * 100, 100)
  const carbsProgress = Math.min((totals.carbs / targetCarbs) * 100, 100)
  const fatProgress = Math.min((totals.fat / targetFat) * 100, 100)
  const remainingCalories = targetCalories - totals.calories
  const remainingProtein = targetProtein - totals.protein

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-background/80 border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button 
              onClick={onBack}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back</span>
            </button>
            <h1 className="text-lg font-bold text-foreground">Calorie Tracker</h1>
            <div className="w-16" />
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6 max-w-2xl">
        {/* Daily Summary Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-2xl bg-card border border-border mb-6"
        >
          <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            Today&apos;s Progress
          </h2>

          {/* Calories */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-orange-400" />
                <span className="text-sm text-muted-foreground">Calories</span>
              </div>
              <div className="text-right">
                <span className="text-lg font-bold text-foreground">{Math.round(totals.calories)}</span>
                <span className="text-muted-foreground"> / {targetCalories}</span>
              </div>
            </div>
            <Progress value={calorieProgress} className="h-3" />
            <div className="flex items-center justify-end mt-1 gap-1">
              {remainingCalories > 0 ? (
                <>
                  <TrendingDown className="w-3 h-3 text-primary" />
                  <span className="text-xs text-primary">{Math.round(remainingCalories)} remaining</span>
                </>
              ) : (
                <>
                  <TrendingUp className="w-3 h-3 text-red-400" />
                  <span className="text-xs text-red-400">{Math.abs(Math.round(remainingCalories))} over</span>
                </>
              )}
            </div>
          </div>

          {/* Macros Grid */}
          <div className="grid grid-cols-3 gap-4">
            <div className="p-3 rounded-xl bg-secondary/50">
              <div className="flex items-center gap-1 mb-1">
                <Beef className="w-3 h-3 text-red-400" />
                <span className="text-xs text-muted-foreground">Protein</span>
              </div>
              <p className="text-lg font-bold text-foreground">{Math.round(totals.protein)}g</p>
              <p className="text-xs text-muted-foreground">/ {targetProtein}g</p>
              <Progress value={proteinProgress} className="h-1.5 mt-2" />
            </div>
            <div className="p-3 rounded-xl bg-secondary/50">
              <div className="flex items-center gap-1 mb-1">
                <Wheat className="w-3 h-3 text-yellow-400" />
                <span className="text-xs text-muted-foreground">Carbs</span>
              </div>
              <p className="text-lg font-bold text-foreground">{Math.round(totals.carbs)}g</p>
              <p className="text-xs text-muted-foreground">/ {targetCarbs}g</p>
              <Progress value={carbsProgress} className="h-1.5 mt-2" />
            </div>
            <div className="p-3 rounded-xl bg-secondary/50">
              <div className="flex items-center gap-1 mb-1">
                <Droplet className="w-3 h-3 text-blue-400" />
                <span className="text-xs text-muted-foreground">Fat</span>
              </div>
              <p className="text-lg font-bold text-foreground">{Math.round(totals.fat)}g</p>
              <p className="text-xs text-muted-foreground">/ {targetFat}g</p>
              <Progress value={fatProgress} className="h-1.5 mt-2" />
            </div>
          </div>
        </motion.div>

        {/* Meal Tabs */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
          {meals.map((meal) => (
            <button
              key={meal.id}
              onClick={() => setSelectedMeal(meal.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap transition-all ${
                selectedMeal === meal.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-card border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              <meal.icon className="w-4 h-4" />
              <span className="text-sm font-medium">{meal.label}</span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search Indian foods... (dal, roti, biryani)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 bg-card border-border text-foreground placeholder:text-muted-foreground h-12 rounded-xl"
          />

          {/* Search Results */}
          <AnimatePresence>
            {filteredFoods.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-xl overflow-hidden z-20 shadow-lg"
              >
                {filteredFoods.map((food) => (
                  <button
                    key={food.name}
                    onClick={() => addFood(food)}
                    className="w-full p-4 flex items-center justify-between hover:bg-secondary/50 transition-colors border-b border-border last:border-b-0 text-left"
                  >
                    <div>
                      <p className="font-medium text-foreground">{food.name}</p>
                      <p className="text-xs text-muted-foreground">{food.serving}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-primary">{food.calories} cal</p>
                      <p className="text-xs text-muted-foreground">{food.protein}g protein</p>
                    </div>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Current Meal Foods */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              {meals.find(m => m.id === selectedMeal)?.label}
              <span className="text-sm font-normal text-muted-foreground">
                ({getFoodsByMeal(selectedMeal).length} items)
              </span>
            </h3>
            <span className="text-sm text-muted-foreground flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {meals.find(m => m.id === selectedMeal)?.time}
            </span>
          </div>

          {getFoodsByMeal(selectedMeal).length === 0 ? (
            <div className="p-8 rounded-xl bg-card border border-dashed border-border text-center">
              <p className="text-muted-foreground">No foods logged for {selectedMeal}</p>
              <p className="text-sm text-muted-foreground mt-1">Search and add foods above</p>
            </div>
          ) : (
            <div className="space-y-3">
              {getFoodsByMeal(selectedMeal).map((food) => (
                <motion.div
                  key={food.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="p-4 rounded-xl bg-card border border-border"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-foreground">{food.name}</p>
                        {showAddedAnimation === food.id && (
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="text-primary"
                          >
                            <Check className="w-4 h-4" />
                          </motion.span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{food.serving} x {food.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-primary">{Math.round(food.calories * food.quantity)} cal</p>
                      <p className="text-xs text-muted-foreground">{Math.round(food.protein * food.quantity)}g protein</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(food.id, -0.5)}
                        className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors"
                      >
                        <Minus className="w-4 h-4 text-foreground" />
                      </button>
                      <span className="text-foreground font-medium w-8 text-center">{food.quantity}</span>
                      <button
                        onClick={() => updateQuantity(food.id, 0.5)}
                        className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors"
                      >
                        <Plus className="w-4 h-4 text-foreground" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeFood(food.id)}
                      className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* All Meals Summary */}
        {trackedFoods.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-8 p-4 rounded-xl bg-primary/10 border border-primary/30"
          >
            <h3 className="font-semibold text-foreground mb-3">All Meals Today</h3>
            <div className="space-y-2">
              {meals.map((meal) => {
                const mealFoods = getFoodsByMeal(meal.id)
                const mealCals = mealFoods.reduce((sum, f) => sum + f.calories * f.quantity, 0)
                const mealProtein = mealFoods.reduce((sum, f) => sum + f.protein * f.quantity, 0)
                if (mealFoods.length === 0) return null
                return (
                  <div key={meal.id} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <meal.icon className="w-4 h-4 text-primary" />
                      <span className="text-foreground">{meal.label}</span>
                      <span className="text-muted-foreground">({mealFoods.length})</span>
                    </div>
                    <div className="text-right">
                      <span className="text-foreground font-medium">{Math.round(mealCals)} cal</span>
                      <span className="text-muted-foreground ml-2">{Math.round(mealProtein)}g</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <footer className="sticky bottom-0 backdrop-blur-md bg-background/80 border-t border-border p-4">
        <div className="container mx-auto max-w-2xl">
          <Button
            onClick={onBack}
            variant="outline"
            className="w-full border-border text-foreground hover:bg-secondary"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </footer>
    </div>
  )
}