"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { 
  ArrowLeft,
  Utensils,
  Sun,
  Moon,
  Coffee,
  Flame,
  Beef,
  IndianRupee,
  CheckCircle2,
  Lightbulb,
  RefreshCw,
  Download,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Target,
  TrendingUp,
  Clock,
  ShoppingBag,
  Plus,
  Calculator
} from "lucide-react"
import type { FormData } from "./diet-form"

interface ResultsDashboardProps {
  formData: FormData
  onStartOver: () => void
  onOpenTracker?: () => void
}

interface SupplementItem {
  name: string
  quantity: string
  calories: number
  protein: number
  cost: number
  timing: string
}

interface Meal {
  name: string
  time: string
  items: SupplementItem[]
  totalCalories: number
  totalProtein: number
  icon: React.ElementType
  iconColor: string
}

interface DayPlan {
  day: string
  meals: Meal[]
  totalCalories: number
  totalProtein: number
  totalCost: number
}

// Food database with costs
const FOOD_DB = {
  // Protein sources
  "Boiled Eggs (2)": { calories: 156, protein: 12, cost: 16, quantity: "2 eggs" },
  "Boiled Eggs (4)": { calories: 312, protein: 24, cost: 32, quantity: "4 eggs" },
  "Whey Protein Shake": { calories: 120, protein: 24, cost: 35, quantity: "1 scoop" },
  "Plant Protein Shake": { calories: 110, protein: 20, cost: 40, quantity: "1 scoop" },
  "Paneer (100g)": { calories: 265, protein: 18, cost: 40, quantity: "100g" },
  "Greek Yogurt": { calories: 100, protein: 17, cost: 45, quantity: "200g" },
  "Curd (200g)": { calories: 98, protein: 11, cost: 20, quantity: "200g" },
  "Soy Chunks (50g)": { calories: 173, protein: 26, cost: 15, quantity: "50g dry" },
  "Peanut Butter Toast": { calories: 190, protein: 8, cost: 25, quantity: "2 tbsp + bread" },
  "Roasted Chana (50g)": { calories: 164, protein: 9, cost: 15, quantity: "50g" },
  "Sprouts Bowl": { calories: 100, protein: 7, cost: 20, quantity: "100g" },
  "Chicken Breast (100g)": { calories: 165, protein: 31, cost: 50, quantity: "100g grilled" },
  "Chicken Breast (150g)": { calories: 248, protein: 47, cost: 75, quantity: "150g grilled" },
  "Fish Fillet (100g)": { calories: 136, protein: 26, cost: 60, quantity: "100g" },
  "Egg Bhurji (3 eggs)": { calories: 300, protein: 21, cost: 35, quantity: "3 eggs" },
  "Omelette (3 eggs)": { calories: 270, protein: 18, cost: 30, quantity: "3 eggs" },
  
  // Carbs/Energy
  "Banana": { calories: 105, protein: 1, cost: 10, quantity: "1 medium" },
  "Apple": { calories: 95, protein: 0, cost: 25, quantity: "1 medium" },
  "Mixed Fruits": { calories: 80, protein: 1, cost: 30, quantity: "100g" },
  "Oats with Milk": { calories: 280, protein: 12, cost: 25, quantity: "50g oats + milk" },
  "Brown Bread (2 slices)": { calories: 140, protein: 6, cost: 15, quantity: "2 slices" },
  "Sweet Potato (100g)": { calories: 103, protein: 2, cost: 15, quantity: "100g boiled" },
  "Poha": { calories: 180, protein: 4, cost: 20, quantity: "1 plate" },
  "Upma": { calories: 200, protein: 5, cost: 25, quantity: "1 bowl" },
  "Idli (3 pcs)": { calories: 117, protein: 3, cost: 20, quantity: "3 idlis" },
  "Dosa": { calories: 133, protein: 3, cost: 30, quantity: "1 dosa" },
  "Paratha": { calories: 150, protein: 4, cost: 25, quantity: "1 paratha" },
  "Roti (2 pcs)": { calories: 160, protein: 6, cost: 15, quantity: "2 rotis" },
  "Rice (1 cup)": { calories: 206, protein: 4, cost: 15, quantity: "1 cup cooked" },
  
  // Healthy fats/snacks
  "Mixed Nuts (30g)": { calories: 180, protein: 5, cost: 35, quantity: "30g" },
  "Almonds (15)": { calories: 105, protein: 4, cost: 25, quantity: "15 nuts" },
  "Makhana (30g)": { calories: 110, protein: 4, cost: 20, quantity: "30g roasted" },
  "Peanuts (30g)": { calories: 170, protein: 7, cost: 10, quantity: "30g roasted" },
  
  // Beverages
  "Black Coffee": { calories: 5, protein: 0, cost: 15, quantity: "1 cup" },
  "Green Tea": { calories: 2, protein: 0, cost: 10, quantity: "1 cup" },
  "Buttermilk": { calories: 40, protein: 3, cost: 15, quantity: "200ml" },
  "Lassi": { calories: 150, protein: 4, cost: 25, quantity: "200ml" },
  "Milk (250ml)": { calories: 150, protein: 8, cost: 15, quantity: "250ml" },
  
  // Light meals
  "Salad Bowl": { calories: 50, protein: 2, cost: 30, quantity: "1 bowl" },
  "Egg Sandwich": { calories: 280, protein: 14, cost: 40, quantity: "1 sandwich" },
  
  // Full meals
  "Dal + Rice": { calories: 350, protein: 12, cost: 50, quantity: "1 plate" },
  "Rajma Rice": { calories: 380, protein: 14, cost: 55, quantity: "1 plate" },
  "Chole + Roti (2)": { calories: 340, protein: 13, cost: 50, quantity: "1 bowl + 2 roti" },
  "Paneer Sabzi + Roti (2)": { calories: 420, protein: 20, cost: 70, quantity: "1 bowl + 2 roti" },
  "Chicken Curry + Rice": { calories: 520, protein: 35, cost: 100, quantity: "1 plate" },
  "Fish Curry + Rice": { calories: 420, protein: 30, cost: 90, quantity: "1 plate" },
  "Egg Curry + Roti (2)": { calories: 380, protein: 18, cost: 60, quantity: "2 eggs + 2 roti" },
  "Veg Thali": { calories: 600, protein: 18, cost: 80, quantity: "full thali" },
  "Non-Veg Thali": { calories: 750, protein: 35, cost: 120, quantity: "full thali" },
}

export function ResultsDashboard({ formData, onStartOver, onOpenTracker }: ResultsDashboardProps) {
  const [selectedDay, setSelectedDay] = useState(0)
  
  // Calculate nutritional targets based on form data
  const weight = parseFloat(formData.weight) || 70
  const height = parseFloat(formData.height) || 170
  const age = parseInt(formData.age) || 25
  const isMale = formData.gender === "male"
  
  // BMR calculation (Mifflin-St Jeor)
  const bmr = isMale 
    ? 10 * weight + 6.25 * height - 5 * age + 5
    : 10 * weight + 6.25 * height - 5 * age - 161

  // Activity multiplier
  const activityMultiplier = formData.activityLevel === "high" ? 1.725 : formData.activityLevel === "moderate" ? 1.55 : 1.2
  
  // Total Daily Energy Expenditure
  let tdee = bmr * activityMultiplier

  // Adjust for goal
  if (formData.goal === "fat-loss") tdee *= 0.8
  else if (formData.goal === "muscle-gain") tdee *= 1.15

  const targetCalories = Math.round(tdee)
  const targetProtein = Math.round(weight * (formData.goal === "muscle-gain" ? 2.2 : 1.6))
  const budget = formData.budget

  // Select items based on goal, diet preference, and budget
  const selectItems = (
    mealType: "breakfast" | "lunch" | "snack" | "dinner",
    remainingBudget: number
  ): SupplementItem[] => {
    const isVeg = formData.dietPreference === "vegetarian"
    const isEgg = formData.dietPreference === "eggitarian"
    const goal = formData.goal
    const isHostel = formData.living === "hostel"
    
    const items: SupplementItem[] = []
    let budgetUsed = 0
    
    const addItem = (name: string, timing: string) => {
      const item = FOOD_DB[name as keyof typeof FOOD_DB]
      if (item && budgetUsed + item.cost <= remainingBudget) {
        items.push({
          name,
          quantity: item.quantity,
          calories: item.calories,
          protein: item.protein,
          cost: item.cost,
          timing
        })
        budgetUsed += item.cost
      }
    }
    
    // Muscle gain diet
    if (goal === "muscle-gain") {
      if (mealType === "breakfast") {
        if (isVeg) {
          addItem("Oats with Milk", "7:30 AM")
          addItem("Peanut Butter Toast", "With oats")
          addItem("Banana", "Post workout")
          addItem("Whey Protein Shake", "After gym")
        } else if (isEgg) {
          addItem("Boiled Eggs (4)", "7:30 AM")
          addItem("Brown Bread (2 slices)", "With eggs")
          addItem("Banana", "8:00 AM")
          addItem("Milk (250ml)", "Morning")
        } else {
          addItem("Omelette (3 eggs)", "7:30 AM")
          addItem("Brown Bread (2 slices)", "With eggs")
          addItem("Milk (250ml)", "Morning")
          addItem("Banana", "Post workout")
        }
      }
      
      if (mealType === "lunch") {
        if (isVeg) {
          addItem("Paneer Sabzi + Roti (2)", "12:30 PM")
          addItem("Curd (200g)", "With lunch")
          addItem("Salad Bowl", "Before meal")
        } else if (isEgg) {
          addItem("Egg Curry + Roti (2)", "12:30 PM")
          addItem("Curd (200g)", "With lunch")
          addItem("Boiled Eggs (2)", "Extra protein")
        } else {
          addItem("Chicken Curry + Rice", "12:30 PM")
          addItem("Curd (200g)", "With lunch")
          addItem("Salad Bowl", "Before meal")
        }
      }
      
      if (mealType === "snack") {
        addItem("Mixed Nuts (30g)", "4:30 PM")
        if (isVeg) {
          addItem("Greek Yogurt", "5:00 PM")
          addItem("Banana", "Pre-workout")
        } else {
          addItem("Boiled Eggs (2)", "4:30 PM")
          addItem("Banana", "Pre-workout")
        }
      }
      
      if (mealType === "dinner") {
        if (isVeg) {
          addItem("Dal + Rice", "8:00 PM")
          addItem("Paneer (100g)", "Extra protein")
          addItem("Curd (200g)", "Before bed")
        } else if (isEgg) {
          addItem("Rajma Rice", "8:00 PM")
          addItem("Egg Bhurji (3 eggs)", "Side dish")
        } else {
          addItem("Chicken Breast (150g)", "8:00 PM")
          addItem("Rice (1 cup)", "With chicken")
          addItem("Salad Bowl", "Side")
        }
        addItem("Milk (250ml)", "Before bed")
      }
    }
    
    // Fat loss diet
    if (goal === "fat-loss") {
      if (mealType === "breakfast") {
        if (isVeg) {
          addItem("Sprouts Bowl", "7:30 AM")
          addItem("Green Tea", "7:00 AM")
          addItem("Apple", "8:00 AM")
        } else if (isEgg) {
          addItem("Boiled Eggs (4)", "7:30 AM - eat whites mostly")
          addItem("Green Tea", "7:00 AM")
        } else {
          addItem("Omelette (3 eggs)", "7:30 AM")
          addItem("Black Coffee", "7:00 AM")
        }
      }
      
      if (mealType === "lunch") {
        addItem("Salad Bowl", "Start with this")
        if (isVeg) {
          addItem("Chole + Roti (2)", "12:30 PM - half portion rice")
          addItem("Buttermilk", "With meal")
        } else if (isEgg) {
          addItem("Egg Curry + Roti (2)", "12:30 PM")
          addItem("Buttermilk", "With meal")
        } else {
          addItem("Chicken Breast (100g)", "Grilled")
          addItem("Salad Bowl", "Extra veggies")
          addItem("Buttermilk", "With meal")
        }
      }
      
      if (mealType === "snack") {
        addItem("Green Tea", "4:30 PM")
        addItem("Roasted Chana (50g)", "High protein")
        addItem("Makhana (30g)", "Low calorie")
      }
      
      if (mealType === "dinner") {
        addItem("Salad Bowl", "Start with salad")
        if (isVeg) {
          addItem("Dal + Rice", "Small portion")
          addItem("Paneer (100g)", "Protein source")
        } else {
          addItem("Fish Fillet (100g)", "Grilled/baked")
          addItem("Roti (2 pcs)", "Whole wheat")
        }
        addItem("Green Tea", "After dinner")
      }
    }
    
    // Maintenance diet
    if (goal === "maintenance") {
      if (mealType === "breakfast") {
        if (isVeg) {
          addItem("Poha", "7:30 AM")
          addItem("Banana", "8:00 AM")
          addItem("Milk (250ml)", "Morning")
        } else {
          addItem("Paratha", "7:30 AM")
          addItem("Boiled Eggs (2)", "With paratha")
          addItem("Curd (200g)", "Side")
        }
      }
      
      if (mealType === "lunch") {
        if (isVeg) {
          addItem("Veg Thali", "12:30 PM")
        } else {
          addItem("Non-Veg Thali", "12:30 PM")
        }
        addItem("Buttermilk", "With meal")
      }
      
      if (mealType === "snack") {
        addItem("Mixed Nuts (30g)", "4:30 PM")
        addItem("Green Tea", "5:00 PM")
        addItem("Banana", "If hungry")
      }
      
      if (mealType === "dinner") {
        if (isVeg) {
          addItem("Dal + Rice", "8:00 PM")
          addItem("Curd (200g)", "For digestion")
        } else {
          addItem("Egg Curry + Roti (2)", "8:00 PM")
          addItem("Salad Bowl", "Side")
        }
      }
    }
    
    return items
  }

  // Generate personalized meal plan
  const generateWeeklyPlan = (): DayPlan[] => {
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    const dailyBudget = budget
    
    return days.map((day) => {
      const budgetPerMeal = dailyBudget / 4
      
      const breakfastItems = selectItems("breakfast", budgetPerMeal * 1.2)
      const lunchItems = selectItems("lunch", budgetPerMeal * 1.3)
      const snackItems = selectItems("snack", budgetPerMeal * 0.6)
      const dinnerItems = selectItems("dinner", budgetPerMeal * 1.2)
      
      const meals: Meal[] = [
        {
          name: "Breakfast",
          time: "7:30 - 9:00 AM",
          items: breakfastItems,
          totalCalories: breakfastItems.reduce((sum, s) => sum + s.calories, 0),
          totalProtein: breakfastItems.reduce((sum, s) => sum + s.protein, 0),
          icon: Sun,
          iconColor: "text-yellow-400"
        },
        {
          name: "Lunch",
          time: "12:30 - 2:00 PM",
          items: lunchItems,
          totalCalories: lunchItems.reduce((sum, s) => sum + s.calories, 0),
          totalProtein: lunchItems.reduce((sum, s) => sum + s.protein, 0),
          icon: Utensils,
          iconColor: "text-orange-400"
        },
        {
          name: "Evening Snack",
          time: "4:30 - 5:30 PM",
          items: snackItems,
          totalCalories: snackItems.reduce((sum, s) => sum + s.calories, 0),
          totalProtein: snackItems.reduce((sum, s) => sum + s.protein, 0),
          icon: Coffee,
          iconColor: "text-amber-400"
        },
        {
          name: "Dinner",
          time: "7:30 - 9:00 PM",
          items: dinnerItems,
          totalCalories: dinnerItems.reduce((sum, s) => sum + s.calories, 0),
          totalProtein: dinnerItems.reduce((sum, s) => sum + s.protein, 0),
          icon: Moon,
          iconColor: "text-blue-400"
        }
      ]

      const totalCalories = meals.reduce((sum, m) => sum + m.totalCalories, 0)
      const totalProtein = meals.reduce((sum, m) => sum + m.totalProtein, 0)
      const totalCost = meals.reduce((sum, m) => sum + m.items.reduce((s, item) => s + item.cost, 0), 0)

      return {
        day,
        meals,
        totalCalories,
        totalProtein,
        totalCost
      }
    })
  }

  const weeklyPlan = generateWeeklyPlan()
  const currentDayPlan = weeklyPlan[selectedDay]
  
  // Budget tracking
  const isWithinBudget = currentDayPlan.totalCost <= budget
  const budgetPercentage = Math.round((currentDayPlan.totalCost / budget) * 100)
  const budgetRemaining = budget - currentDayPlan.totalCost

  // Personalized tips
  const getTips = () => {
    const tips = []
    
    if (formData.goal === "fat-loss") {
      tips.push(
        "Eat salad or raita FIRST to fill up on low-calorie foods",
        "Skip or halve the rice portion - take extra roti instead",
        "Drink green tea or black coffee between meals to curb hunger",
        "Walk for 30 mins after dinner to boost fat burning"
      )
    } else if (formData.goal === "muscle-gain") {
      tips.push(
        "Never skip meals - consistency is key for gains",
        "Add extra eggs/paneer to every meal for protein",
        "Have a protein shake within 30 mins after gym",
        "Sleep 7-8 hours - muscles grow during rest"
      )
    } else {
      tips.push(
        "Maintain consistent meal timings for better metabolism",
        "Balance your plate with protein, carbs, and veggies",
        "Stay hydrated - drink 3-4 liters of water daily",
        "Include fruits as mid-meal snacks"
      )
    }
    
    return tips
  }

  const handleNavigateDay = (direction: "prev" | "next") => {
    if (direction === "prev") {
      setSelectedDay(prev => (prev === 0 ? 6 : prev - 1))
    } else {
      setSelectedDay(prev => (prev === 6 ? 0 : prev + 1))
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-background/80 border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button 
              onClick={onStartOver}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Start Over</span>
            </button>
            <h1 className="text-lg font-bold text-foreground">Your Diet Plan</h1>
            <Button
              size="sm"
              variant="outline"
              onClick={onOpenTracker}
              className="border-primary text-primary hover:bg-primary/10"
            >
              <Calculator className="w-4 h-4 mr-1" />
              Track
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6 max-w-2xl">
        {/* Day Navigator */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-6 p-4 rounded-2xl bg-card border border-border"
        >
          <button
            onClick={() => handleNavigateDay("prev")}
            className="p-2 rounded-lg hover:bg-secondary transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-foreground" />
          </button>
          
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-primary" />
            <span className="text-lg font-semibold text-foreground">{currentDayPlan.day}</span>
          </div>
          
          <button
            onClick={() => handleNavigateDay("next")}
            className="p-2 rounded-lg hover:bg-secondary transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-foreground" />
          </button>
        </motion.div>

        {/* Day Pills */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-6 scrollbar-hide">
          {weeklyPlan.map((day, index) => (
            <button
              key={day.day}
              onClick={() => setSelectedDay(index)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                selectedDay === index
                  ? "bg-primary text-primary-foreground"
                  : "bg-card border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {day.day.slice(0, 3)}
            </button>
          ))}
        </div>

        {/* Daily Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-2xl bg-card border border-border mb-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              Daily Targets
            </h2>
            <span className="text-sm text-muted-foreground capitalize">
              {formData.goal?.replace("-", " ")}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="p-4 rounded-xl bg-secondary/50">
              <div className="flex items-center gap-2 mb-1">
                <Flame className="w-4 h-4 text-orange-400" />
                <span className="text-sm text-muted-foreground">Calories</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold text-foreground">{currentDayPlan.totalCalories}</span>
                <span className="text-sm text-muted-foreground">/ {targetCalories}</span>
              </div>
              <Progress 
                value={(currentDayPlan.totalCalories / targetCalories) * 100} 
                className="mt-2 h-2"
              />
            </div>

            <div className="p-4 rounded-xl bg-secondary/50">
              <div className="flex items-center gap-2 mb-1">
                <Beef className="w-4 h-4 text-red-400" />
                <span className="text-sm text-muted-foreground">Protein</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold text-foreground">{currentDayPlan.totalProtein}g</span>
                <span className="text-sm text-muted-foreground">/ {targetProtein}g</span>
              </div>
              <Progress 
                value={(currentDayPlan.totalProtein / targetProtein) * 100} 
                className="mt-2 h-2"
              />
            </div>
          </div>

          {/* Budget */}
          <div className={`p-4 rounded-xl ${isWithinBudget ? "bg-primary/10" : "bg-red-500/10"}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <IndianRupee className={`w-4 h-4 ${isWithinBudget ? "text-primary" : "text-red-400"}`} />
                <span className="text-sm text-muted-foreground">Daily Budget</span>
              </div>
              <div className="text-right">
                <span className={`text-lg font-bold ${isWithinBudget ? "text-primary" : "text-red-400"}`}>
                  Rs. {currentDayPlan.totalCost}
                </span>
                <span className="text-sm text-muted-foreground"> / Rs. {budget}</span>
              </div>
            </div>
            <Progress 
              value={budgetPercentage} 
              className="mt-2 h-2"
            />
            <p className="text-xs mt-2 text-muted-foreground">
              {isWithinBudget 
                ? `Rs. ${budgetRemaining} remaining for extras` 
                : `Rs. ${Math.abs(budgetRemaining)} over budget`
              }
            </p>
          </div>
        </motion.div>

        {/* Meals */}
        <div className="space-y-4 mb-6">
          {currentDayPlan.meals.map((meal, index) => (
            <motion.div
              key={meal.name}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="p-5 rounded-2xl bg-card border border-border"
            >
              {/* Meal Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl bg-secondary flex items-center justify-center`}>
                    <meal.icon className={`w-5 h-5 ${meal.iconColor}`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{meal.name}</h3>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {meal.time}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-primary">{meal.totalCalories} cal</p>
                  <p className="text-xs text-muted-foreground">{meal.totalProtein}g protein</p>
                </div>
              </div>

              {/* Items */}
              <div className="space-y-2">
                {meal.items.map((item, idx) => (
                  <div 
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-xl bg-secondary/30"
                  >
                    <div className="flex items-center gap-3">
                      <ShoppingBag className="w-4 h-4 text-primary" />
                      <div>
                        <p className="text-sm font-medium text-foreground">{item.name}</p>
                        <p className="text-xs text-muted-foreground">{item.timing}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">{item.calories} cal | {item.protein}g</p>
                      <p className="text-xs text-primary font-medium">Rs. {item.cost}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Tips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-5 rounded-2xl bg-primary/10 border border-primary/30 mb-6"
        >
          <h3 className="font-semibold text-foreground flex items-center gap-2 mb-4">
            <Lightbulb className="w-5 h-5 text-primary" />
            Tips for {formData.goal?.replace("-", " ")}
          </h3>
          <div className="space-y-3">
            {getTips().map((tip, index) => (
              <div key={index} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <p className="text-sm text-muted-foreground">{tip}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-4">
          <Button
            variant="outline"
            className="border-border text-foreground hover:bg-secondary"
          >
            <Download className="w-4 h-4 mr-2" />
            Save Plan
          </Button>
          <Button
            variant="outline"
            onClick={onStartOver}
            className="border-primary text-primary hover:bg-primary/10"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Regenerate
          </Button>
        </div>

        {/* Calorie Tracker CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 p-5 rounded-2xl bg-gradient-to-r from-primary/20 to-primary/5 border border-primary/30"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <Calculator className="w-5 h-5 text-primary" />
                AI Calorie Tracker
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                Track what you actually eat with our Indian food database
              </p>
            </div>
            <Button
              onClick={onOpenTracker}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="w-4 h-4 mr-1" />
              Track
            </Button>
          </div>
        </motion.div>
      </main>
    </div>
  )
}
