"use client"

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

// Comprehensive Indian food database
const INDIAN_FOOD_DATABASE: Omit<FoodItem, "id" | "category">[] = [
  // Breakfast Items
  { name: "Idli (1 piece)", calories: 39, protein: 1, carbs: 8, fat: 0.1, serving: "1 idli" },
  { name: "Dosa (Plain)", calories: 133, protein: 3, carbs: 22, fat: 4, serving: "1 dosa" },
  { name: "Masala Dosa", calories: 206, protein: 4, carbs: 30, fat: 8, serving: "1 dosa" },
  { name: "Poha (1 plate)", calories: 180, protein: 4, carbs: 32, fat: 5, serving: "1 plate" },
  { name: "Upma (1 bowl)", calories: 200, protein: 5, carbs: 35, fat: 6, serving: "1 bowl" },
  { name: "Paratha (Plain)", calories: 150, protein: 4, carbs: 25, fat: 5, serving: "1 paratha" },
  { name: "Aloo Paratha", calories: 210, protein: 5, carbs: 30, fat: 8, serving: "1 paratha" },
  { name: "Chole Bhature (1 set)", calories: 450, protein: 12, carbs: 55, fat: 20, serving: "1 bhatura + chole" },
  { name: "Puri (1 piece)", calories: 90, protein: 2, carbs: 10, fat: 5, serving: "1 puri" },
  { name: "Vada (1 piece)", calories: 120, protein: 3, carbs: 12, fat: 7, serving: "1 vada" },
  { name: "Uttapam", calories: 180, protein: 5, carbs: 28, fat: 6, serving: "1 uttapam" },
  
  // Main Course - Rice
  { name: "Plain Rice (1 cup)", calories: 206, protein: 4, carbs: 45, fat: 0.4, serving: "1 cup cooked" },
  { name: "Jeera Rice (1 cup)", calories: 230, protein: 5, carbs: 42, fat: 5, serving: "1 cup" },
  { name: "Veg Biryani (1 plate)", calories: 350, protein: 8, carbs: 55, fat: 10, serving: "1 plate" },
  { name: "Chicken Biryani (1 plate)", calories: 450, protein: 22, carbs: 50, fat: 18, serving: "1 plate" },
  { name: "Mutton Biryani (1 plate)", calories: 500, protein: 25, carbs: 48, fat: 22, serving: "1 plate" },
  { name: "Egg Biryani (1 plate)", calories: 380, protein: 18, carbs: 52, fat: 12, serving: "1 plate" },
  { name: "Pulao (1 cup)", calories: 250, protein: 5, carbs: 40, fat: 7, serving: "1 cup" },
  { name: "Curd Rice (1 bowl)", calories: 180, protein: 6, carbs: 30, fat: 4, serving: "1 bowl" },
  { name: "Lemon Rice (1 cup)", calories: 220, protein: 4, carbs: 42, fat: 5, serving: "1 cup" },
  
  // Main Course - Rotis
  { name: "Chapati (1 piece)", calories: 80, protein: 3, carbs: 15, fat: 1.5, serving: "1 chapati" },
  { name: "Roti (1 piece)", calories: 80, protein: 3, carbs: 15, fat: 1.5, serving: "1 roti" },
  { name: "Naan (1 piece)", calories: 262, protein: 8, carbs: 45, fat: 5, serving: "1 naan" },
  { name: "Butter Naan", calories: 310, protein: 8, carbs: 45, fat: 10, serving: "1 naan" },
  { name: "Garlic Naan", calories: 290, protein: 8, carbs: 48, fat: 8, serving: "1 naan" },
  { name: "Kulcha (1 piece)", calories: 200, protein: 5, carbs: 35, fat: 5, serving: "1 kulcha" },
  { name: "Bhatura (1 piece)", calories: 300, protein: 7, carbs: 40, fat: 13, serving: "1 bhatura" },
  
  // Dals & Curries
  { name: "Dal Tadka (1 bowl)", calories: 150, protein: 9, carbs: 20, fat: 4, serving: "1 bowl" },
  { name: "Dal Fry (1 bowl)", calories: 160, protein: 10, carbs: 18, fat: 5, serving: "1 bowl" },
  { name: "Dal Makhani (1 bowl)", calories: 230, protein: 10, carbs: 22, fat: 12, serving: "1 bowl" },
  { name: "Sambar (1 bowl)", calories: 120, protein: 6, carbs: 18, fat: 3, serving: "1 bowl" },
  { name: "Rasam (1 bowl)", calories: 50, protein: 2, carbs: 8, fat: 1, serving: "1 bowl" },
  { name: "Rajma (1 bowl)", calories: 180, protein: 10, carbs: 25, fat: 5, serving: "1 bowl" },
  { name: "Chole (1 bowl)", calories: 170, protein: 9, carbs: 24, fat: 5, serving: "1 bowl" },
  { name: "Kadhi (1 bowl)", calories: 130, protein: 5, carbs: 15, fat: 6, serving: "1 bowl" },
  { name: "Kadhi Pakora (1 bowl)", calories: 200, protein: 6, carbs: 20, fat: 10, serving: "1 bowl" },
  
  // Vegetable Dishes
  { name: "Aloo Gobi (1 bowl)", calories: 130, protein: 3, carbs: 18, fat: 5, serving: "1 bowl" },
  { name: "Aloo Matar (1 bowl)", calories: 150, protein: 4, carbs: 20, fat: 6, serving: "1 bowl" },
  { name: "Bhindi Fry (1 bowl)", calories: 100, protein: 2, carbs: 12, fat: 5, serving: "1 bowl" },
  { name: "Baingan Bharta (1 bowl)", calories: 120, protein: 3, carbs: 15, fat: 5, serving: "1 bowl" },
  { name: "Mix Veg (1 bowl)", calories: 110, protein: 3, carbs: 14, fat: 5, serving: "1 bowl" },
  { name: "Palak Paneer (1 bowl)", calories: 280, protein: 15, carbs: 12, fat: 20, serving: "1 bowl" },
  { name: "Paneer Butter Masala (1 bowl)", calories: 350, protein: 16, carbs: 15, fat: 25, serving: "1 bowl" },
  { name: "Shahi Paneer (1 bowl)", calories: 320, protein: 14, carbs: 14, fat: 24, serving: "1 bowl" },
  { name: "Paneer Bhurji (1 bowl)", calories: 250, protein: 16, carbs: 8, fat: 18, serving: "1 bowl" },
  { name: "Matar Paneer (1 bowl)", calories: 280, protein: 14, carbs: 18, fat: 18, serving: "1 bowl" },
  { name: "Jeera Aloo (1 bowl)", calories: 140, protein: 2, carbs: 22, fat: 5, serving: "1 bowl" },
  { name: "Dum Aloo (1 bowl)", calories: 200, protein: 4, carbs: 25, fat: 10, serving: "1 bowl" },
  
  // Non-Veg Dishes
  { name: "Butter Chicken (1 bowl)", calories: 400, protein: 28, carbs: 12, fat: 28, serving: "1 bowl" },
  { name: "Chicken Curry (1 bowl)", calories: 320, protein: 26, carbs: 10, fat: 20, serving: "1 bowl" },
  { name: "Tandoori Chicken (2 pcs)", calories: 280, protein: 35, carbs: 5, fat: 14, serving: "2 pieces" },
  { name: "Chicken Tikka (6 pcs)", calories: 220, protein: 28, carbs: 4, fat: 10, serving: "6 pieces" },
  { name: "Chicken Korma (1 bowl)", calories: 380, protein: 26, carbs: 12, fat: 26, serving: "1 bowl" },
  { name: "Egg Curry (2 eggs)", calories: 250, protein: 14, carbs: 10, fat: 18, serving: "2 eggs" },
  { name: "Fish Curry (1 bowl)", calories: 220, protein: 24, carbs: 8, fat: 10, serving: "1 bowl" },
  { name: "Fish Fry (1 piece)", calories: 180, protein: 20, carbs: 8, fat: 8, serving: "1 piece" },
  { name: "Mutton Curry (1 bowl)", calories: 350, protein: 25, carbs: 8, fat: 25, serving: "1 bowl" },
  { name: "Mutton Rogan Josh (1 bowl)", calories: 380, protein: 28, carbs: 10, fat: 26, serving: "1 bowl" },
  { name: "Keema (1 bowl)", calories: 300, protein: 22, carbs: 8, fat: 20, serving: "1 bowl" },
  { name: "Prawn Curry (1 bowl)", calories: 200, protein: 22, carbs: 8, fat: 9, serving: "1 bowl" },
  
  // Eggs
  { name: "Boiled Egg (1)", calories: 78, protein: 6, carbs: 0.6, fat: 5, serving: "1 egg" },
  { name: "Omelette (2 eggs)", calories: 180, protein: 12, carbs: 2, fat: 14, serving: "2 eggs" },
  { name: "Egg Bhurji (2 eggs)", calories: 200, protein: 14, carbs: 4, fat: 15, serving: "2 eggs" },
  { name: "Fried Egg (1)", calories: 90, protein: 6, carbs: 0.4, fat: 7, serving: "1 egg" },
  
  // Dairy
  { name: "Milk (1 glass)", calories: 150, protein: 8, carbs: 12, fat: 8, serving: "250ml" },
  { name: "Curd/Dahi (1 bowl)", calories: 98, protein: 11, carbs: 4, fat: 4, serving: "200g" },
  { name: "Lassi (Sweet)", calories: 170, protein: 5, carbs: 28, fat: 4, serving: "1 glass" },
  { name: "Lassi (Salted)", calories: 100, protein: 5, carbs: 8, fat: 4, serving: "1 glass" },
  { name: "Buttermilk/Chaas", calories: 40, protein: 3, carbs: 5, fat: 1, serving: "1 glass" },
  { name: "Paneer (100g)", calories: 265, protein: 18, carbs: 3, fat: 20, serving: "100g" },
  { name: "Raita (1 bowl)", calories: 80, protein: 4, carbs: 8, fat: 3, serving: "1 bowl" },
  
  // Snacks
  { name: "Samosa (1 piece)", calories: 250, protein: 4, carbs: 25, fat: 15, serving: "1 samosa" },
  { name: "Pakora (5 pieces)", calories: 200, protein: 4, carbs: 18, fat: 12, serving: "5 pieces" },
  { name: "Bhel Puri", calories: 180, protein: 4, carbs: 30, fat: 5, serving: "1 plate" },
  { name: "Pani Puri (6 pieces)", calories: 150, protein: 3, carbs: 25, fat: 4, serving: "6 puris" },
  { name: "Sev Puri", calories: 200, protein: 4, carbs: 28, fat: 8, serving: "1 plate" },
  { name: "Dahi Puri", calories: 220, protein: 5, carbs: 32, fat: 8, serving: "1 plate" },
  { name: "Aloo Tikki (2 pieces)", calories: 200, protein: 4, carbs: 28, fat: 8, serving: "2 pieces" },
  { name: "Pav Bhaji", calories: 350, protein: 8, carbs: 45, fat: 15, serving: "1 plate" },
  { name: "Vada Pav", calories: 280, protein: 6, carbs: 35, fat: 12, serving: "1 vada pav" },
  { name: "Kachori (1 piece)", calories: 180, protein: 3, carbs: 20, fat: 10, serving: "1 kachori" },
  { name: "Dhokla (3 pieces)", calories: 150, protein: 6, carbs: 22, fat: 4, serving: "3 pieces" },
  { name: "Khaman (3 pieces)", calories: 140, protein: 5, carbs: 20, fat: 4, serving: "3 pieces" },
  { name: "Thepla (2 pieces)", calories: 180, protein: 5, carbs: 25, fat: 7, serving: "2 theplas" },
  { name: "Mathri (4 pieces)", calories: 200, protein: 3, carbs: 22, fat: 12, serving: "4 pieces" },
  
  // Protein Supplements
  { name: "Whey Protein Shake", calories: 120, protein: 24, carbs: 3, fat: 1.5, serving: "1 scoop" },
  { name: "Plant Protein Shake", calories: 110, protein: 20, carbs: 4, fat: 2, serving: "1 scoop" },
  { name: "Soy Chunks (50g dry)", calories: 173, protein: 26, carbs: 13, fat: 0.5, serving: "50g dry" },
  { name: "Sprouts (1 bowl)", calories: 100, protein: 7, carbs: 15, fat: 1, serving: "1 bowl" },
  { name: "Roasted Chana (50g)", calories: 164, protein: 9, carbs: 27, fat: 2.5, serving: "50g" },
  
  // Fruits
  { name: "Banana (1 medium)", calories: 105, protein: 1, carbs: 27, fat: 0.4, serving: "1 banana" },
  { name: "Apple (1 medium)", calories: 95, protein: 0.5, carbs: 25, fat: 0.3, serving: "1 apple" },
  { name: "Orange (1 medium)", calories: 62, protein: 1, carbs: 15, fat: 0.2, serving: "1 orange" },
  { name: "Mango (1 cup)", calories: 100, protein: 1, carbs: 25, fat: 0.6, serving: "1 cup" },
  { name: "Papaya (1 cup)", calories: 55, protein: 0.8, carbs: 14, fat: 0.2, serving: "1 cup" },
  { name: "Watermelon (1 cup)", calories: 46, protein: 0.9, carbs: 12, fat: 0.2, serving: "1 cup" },
  { name: "Grapes (1 cup)", calories: 104, protein: 1, carbs: 27, fat: 0.2, serving: "1 cup" },
  { name: "Pomegranate (1/2)", calories: 70, protein: 1.5, carbs: 16, fat: 1, serving: "half" },
  { name: "Guava (1 medium)", calories: 68, protein: 2.5, carbs: 14, fat: 1, serving: "1 guava" },
  { name: "Chikoo (2 medium)", calories: 140, protein: 1, carbs: 33, fat: 1, serving: "2 chikoos" },
  
  // Dry Fruits & Nuts
  { name: "Almonds (15 pieces)", calories: 105, protein: 4, carbs: 4, fat: 9, serving: "15 almonds" },
  { name: "Cashews (15 pieces)", calories: 140, protein: 4, carbs: 8, fat: 11, serving: "15 cashews" },
  { name: "Walnuts (7 halves)", calories: 90, protein: 2, carbs: 2, fat: 9, serving: "7 halves" },
  { name: "Peanuts (30g)", calories: 170, protein: 7, carbs: 5, fat: 14, serving: "30g" },
  { name: "Mixed Nuts (30g)", calories: 180, protein: 5, carbs: 6, fat: 16, serving: "30g" },
  { name: "Makhana (30g)", calories: 110, protein: 4, carbs: 20, fat: 0.5, serving: "30g" },
  { name: "Raisins (30g)", calories: 85, protein: 1, carbs: 22, fat: 0.1, serving: "30g" },
  { name: "Dates (3 pieces)", calories: 66, protein: 0.5, carbs: 18, fat: 0, serving: "3 dates" },
  
  // Beverages
  { name: "Chai/Tea (1 cup)", calories: 50, protein: 1, carbs: 8, fat: 1.5, serving: "1 cup" },
  { name: "Black Tea", calories: 2, protein: 0, carbs: 0.5, fat: 0, serving: "1 cup" },
  { name: "Green Tea", calories: 2, protein: 0, carbs: 0, fat: 0, serving: "1 cup" },
  { name: "Coffee with Milk", calories: 60, protein: 2, carbs: 8, fat: 2, serving: "1 cup" },
  { name: "Black Coffee", calories: 5, protein: 0, carbs: 0, fat: 0, serving: "1 cup" },
  { name: "Fresh Lime Water", calories: 25, protein: 0, carbs: 6, fat: 0, serving: "1 glass" },
  { name: "Coconut Water", calories: 45, protein: 2, carbs: 9, fat: 0.5, serving: "1 glass" },
  { name: "Sugarcane Juice", calories: 180, protein: 0, carbs: 45, fat: 0, serving: "1 glass" },
  { name: "Mango Shake", calories: 220, protein: 5, carbs: 40, fat: 5, serving: "1 glass" },
  { name: "Banana Shake", calories: 200, protein: 6, carbs: 35, fat: 5, serving: "1 glass" },
  
  // Sweets
  { name: "Gulab Jamun (2 pieces)", calories: 300, protein: 4, carbs: 45, fat: 12, serving: "2 pieces" },
  { name: "Rasgulla (2 pieces)", calories: 180, protein: 4, carbs: 35, fat: 2, serving: "2 pieces" },
  { name: "Jalebi (3 pieces)", calories: 250, protein: 2, carbs: 50, fat: 8, serving: "3 pieces" },
  { name: "Kheer (1 bowl)", calories: 200, protein: 5, carbs: 35, fat: 5, serving: "1 bowl" },
  { name: "Halwa (1 bowl)", calories: 250, protein: 3, carbs: 40, fat: 10, serving: "1 bowl" },
  { name: "Ladoo (1 piece)", calories: 180, protein: 3, carbs: 25, fat: 8, serving: "1 ladoo" },
  { name: "Barfi (2 pieces)", calories: 200, protein: 4, carbs: 28, fat: 8, serving: "2 pieces" },
  { name: "Ice Cream (1 scoop)", calories: 140, protein: 2, carbs: 17, fat: 7, serving: "1 scoop" },
  
  // Salads & Light
  { name: "Green Salad", calories: 30, protein: 1, carbs: 6, fat: 0.2, serving: "1 bowl" },
  { name: "Kachumber Salad", calories: 40, protein: 1, carbs: 8, fat: 0.5, serving: "1 bowl" },
  { name: "Cucumber (1 whole)", calories: 16, protein: 0.7, carbs: 4, fat: 0.1, serving: "1 cucumber" },
  { name: "Tomato (1 medium)", calories: 22, protein: 1, carbs: 5, fat: 0.2, serving: "1 tomato" },
  { name: "Onion (1 medium)", calories: 40, protein: 1, carbs: 9, fat: 0.1, serving: "1 onion" },
  
  // Others
  { name: "Peanut Butter Toast", calories: 190, protein: 8, carbs: 18, fat: 10, serving: "1 slice + 2 tbsp" },
  { name: "Oats (50g cooked)", calories: 190, protein: 7, carbs: 32, fat: 4, serving: "50g dry" },
  { name: "Cornflakes with Milk", calories: 200, protein: 5, carbs: 40, fat: 2, serving: "1 bowl" },
  { name: "Brown Bread (2 slices)", calories: 140, protein: 6, carbs: 26, fat: 2, serving: "2 slices" },
  { name: "White Bread (2 slices)", calories: 160, protein: 5, carbs: 30, fat: 2, serving: "2 slices" },
]

export function CalorieTracker({ onBack, targetCalories = 2000, targetProtein = 120 }: CalorieTrackerProps) {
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
            </div>
            <div className="p-3 rounded-xl bg-secondary/50">
              <div className="flex items-center gap-1 mb-1">
                <Droplet className="w-3 h-3 text-blue-400" />
                <span className="text-xs text-muted-foreground">Fat</span>
              </div>
              <p className="text-lg font-bold text-foreground">{Math.round(totals.fat)}g</p>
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
