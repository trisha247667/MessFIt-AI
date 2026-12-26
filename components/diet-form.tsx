"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { 
  ArrowLeft, 
  ArrowRight, 
  Flame, 
  Dumbbell, 
  Scale,
  User,
  Ruler,
  Activity,
  Home,
  Building2,
  Leaf,
  Egg,
  Drumstick,
  Sparkles,
  Loader2
} from "lucide-react"

export interface FormData {
  goal: "fat-loss" | "muscle-gain" | "maintenance" | null
  age: string
  gender: "male" | "female" | null
  weight: string
  height: string
  activityLevel: "low" | "moderate" | "high" | null
  living: "hostel" | "home" | null
  dietPreference: "vegetarian" | "eggitarian" | "non-vegetarian" | null
  budget: number
}

interface DietFormProps {
  onComplete: (data: FormData) => void
  onBack: () => void
}

export function DietForm({ onComplete, onBack }: DietFormProps) {
  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState<FormData>({
    goal: null,
    age: "",
    gender: null,
    weight: "",
    height: "",
    activityLevel: null,
    living: null,
    dietPreference: null,
    budget: 200
  })

  const totalSteps = 5

  const calculateBMI = () => {
    const weight = parseFloat(formData.weight)
    const heightCm = parseFloat(formData.height)
    if (weight && heightCm) {
      const heightM = heightCm / 100
      const bmi = weight / (heightM * heightM)
      return bmi.toFixed(1)
    }
    return null
  }

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { label: "Underweight", color: "text-yellow-400" }
    if (bmi < 25) return { label: "Normal", color: "text-primary" }
    if (bmi < 30) return { label: "Overweight", color: "text-orange-400" }
    return { label: "Obese", color: "text-red-400" }
  }

  const canProceed = () => {
    switch (step) {
      case 1:
        return formData.goal !== null
      case 2:
        return formData.age && formData.gender && formData.weight && formData.height
      case 3:
        return formData.activityLevel !== null && formData.living !== null
      case 4:
        return formData.dietPreference !== null
      case 5:
        return true
      default:
        return false
    }
  }

  const handleNext = async () => {
    if (step < totalSteps) {
      setStep(step + 1)
    } else {
      setIsLoading(true)
      
      // Submit data to Google Sheets
      try {
        await fetch("/api/submit-to-sheets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData)
        })
      } catch (error) {
        console.error("[v0] Failed to submit to sheets:", error)
      }
      
      setTimeout(() => {
        onComplete(formData)
      }, 2000)
    }
  }

  const handlePrev = () => {
    if (step > 1) {
      setStep(step - 1)
    } else {
      onBack()
    }
  }

  const bmi = calculateBMI()
  const bmiCategory = bmi ? getBMICategory(parseFloat(bmi)) : null

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header with Progress */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-background/80 border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <button 
              onClick={handlePrev}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back</span>
            </button>
            <span className="text-sm text-muted-foreground">Step {step} of {totalSteps}</span>
          </div>
          
          {/* Progress Bar */}
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-primary rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${(step / totalSteps) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      </header>

      {/* Form Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <div className="w-full max-w-2xl">
          <AnimatePresence mode="wait">
            {/* Step 1: Goal Selection */}
            {step === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
                className="space-y-8"
              >
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-foreground mb-2">What&apos;s your goal?</h2>
                  <p className="text-muted-foreground">Select your primary fitness objective</p>
                </div>

                <div className="grid gap-4">
                  {[
                    { id: "fat-loss", icon: Flame, label: "Fat Loss", description: "Burn fat and get lean" },
                    { id: "muscle-gain", icon: Dumbbell, label: "Muscle Gain", description: "Build muscle mass" },
                    { id: "maintenance", icon: Scale, label: "Maintenance", description: "Maintain current weight" }
                  ].map((goal) => (
                    <motion.button
                      key={goal.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setFormData({ ...formData, goal: goal.id as FormData["goal"] })}
                      className={`p-6 rounded-2xl border-2 transition-all duration-300 text-left flex items-center gap-4 ${
                        formData.goal === goal.id 
                          ? "border-primary bg-primary/10" 
                          : "border-border bg-card hover:border-primary/50"
                      }`}
                    >
                      <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                        formData.goal === goal.id ? "bg-primary" : "bg-secondary"
                      }`}>
                        <goal.icon className={`w-7 h-7 ${
                          formData.goal === goal.id ? "text-primary-foreground" : "text-muted-foreground"
                        }`} />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-foreground">{goal.label}</h3>
                        <p className="text-sm text-muted-foreground">{goal.description}</p>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 2: Body Details */}
            {step === 2 && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
                className="space-y-8"
              >
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-foreground mb-2">Body Details</h2>
                  <p className="text-muted-foreground">Help us calculate your nutritional needs</p>
                </div>

                <div className="grid gap-6">
                  {/* Age and Gender */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="age" className="text-foreground flex items-center gap-2">
                        <User className="w-4 h-4 text-primary" />
                        Age
                      </Label>
                      <Input
                        id="age"
                        type="number"
                        placeholder="25"
                        value={formData.age}
                        onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                        className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-foreground">Gender</Label>
                      <div className="grid grid-cols-2 gap-2">
                        {["male", "female"].map((g) => (
                          <button
                            key={g}
                            onClick={() => setFormData({ ...formData, gender: g as FormData["gender"] })}
                            className={`py-3 px-4 rounded-xl border-2 transition-all capitalize ${
                              formData.gender === g
                                ? "border-primary bg-primary/10 text-foreground"
                                : "border-border bg-card text-muted-foreground hover:border-primary/50"
                            }`}
                          >
                            {g}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Weight and Height */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="weight" className="text-foreground flex items-center gap-2">
                        <Scale className="w-4 h-4 text-primary" />
                        Weight (kg)
                      </Label>
                      <Input
                        id="weight"
                        type="number"
                        placeholder="70"
                        value={formData.weight}
                        onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                        className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="height" className="text-foreground flex items-center gap-2">
                        <Ruler className="w-4 h-4 text-primary" />
                        Height (cm)
                      </Label>
                      <Input
                        id="height"
                        type="number"
                        placeholder="175"
                        value={formData.height}
                        onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                        className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                      />
                    </div>
                  </div>

                  {/* Live BMI Display */}
                  {bmi && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 rounded-xl bg-card border border-border"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Your BMI</span>
                        <div className="flex items-center gap-2">
                          <span className="text-2xl font-bold text-foreground">{bmi}</span>
                          {bmiCategory && (
                            <span className={`text-sm font-medium ${bmiCategory.color}`}>
                              ({bmiCategory.label})
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Step 3: Lifestyle */}
            {step === 3 && (
              <motion.div
                key="step-3"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
                className="space-y-8"
              >
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-foreground mb-2">Your Lifestyle</h2>
                  <p className="text-muted-foreground">Tell us about your daily activity</p>
                </div>

                <div className="space-y-6">
                  {/* Activity Level */}
                  <div className="space-y-3">
                    <Label className="text-foreground flex items-center gap-2">
                      <Activity className="w-4 h-4 text-primary" />
                      Activity Level
                    </Label>
                    <div className="grid gap-3">
                      {[
                        { id: "low", label: "Low", description: "Mostly sitting, minimal exercise" },
                        { id: "moderate", label: "Moderate", description: "Light exercise 3-4 times/week" },
                        { id: "high", label: "High", description: "Intense exercise daily" }
                      ].map((level) => (
                        <button
                          key={level.id}
                          onClick={() => setFormData({ ...formData, activityLevel: level.id as FormData["activityLevel"] })}
                          className={`p-4 rounded-xl border-2 transition-all text-left ${
                            formData.activityLevel === level.id
                              ? "border-primary bg-primary/10"
                              : "border-border bg-card hover:border-primary/50"
                          }`}
                        >
                          <h4 className="font-semibold text-foreground">{level.label}</h4>
                          <p className="text-sm text-muted-foreground">{level.description}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Living Situation */}
                  <div className="space-y-3">
                    <Label className="text-foreground">Where do you live?</Label>
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { id: "hostel", icon: Building2, label: "Hostel" },
                        { id: "home", icon: Home, label: "Home" }
                      ].map((option) => (
                        <button
                          key={option.id}
                          onClick={() => setFormData({ ...formData, living: option.id as FormData["living"] })}
                          className={`p-6 rounded-xl border-2 transition-all flex flex-col items-center gap-3 ${
                            formData.living === option.id
                              ? "border-primary bg-primary/10"
                              : "border-border bg-card hover:border-primary/50"
                          }`}
                        >
                          <option.icon className={`w-8 h-8 ${
                            formData.living === option.id ? "text-primary" : "text-muted-foreground"
                          }`} />
                          <span className={`font-medium ${
                            formData.living === option.id ? "text-foreground" : "text-muted-foreground"
                          }`}>{option.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 4: Diet Preferences */}
            {step === 4 && (
              <motion.div
                key="step-4"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
                className="space-y-8"
              >
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-foreground mb-2">Diet Preferences</h2>
                  <p className="text-muted-foreground">Choose your food preferences and budget</p>
                </div>

                <div className="space-y-8">
                  {/* Diet Type */}
                  <div className="space-y-4">
                    <Label className="text-foreground">Diet Type</Label>
                    <div className="grid grid-cols-3 gap-4">
                      {[
                        { id: "vegetarian", icon: Leaf, label: "Veg", color: "text-green-500" },
                        { id: "eggitarian", icon: Egg, label: "Egg", color: "text-yellow-500" },
                        { id: "non-vegetarian", icon: Drumstick, label: "Non-Veg", color: "text-red-500" }
                      ].map((diet) => (
                        <button
                          key={diet.id}
                          onClick={() => setFormData({ ...formData, dietPreference: diet.id as FormData["dietPreference"] })}
                          className={`p-6 rounded-xl border-2 transition-all flex flex-col items-center gap-3 ${
                            formData.dietPreference === diet.id
                              ? "border-primary bg-primary/10"
                              : "border-border bg-card hover:border-primary/50"
                          }`}
                        >
                          <diet.icon className={`w-8 h-8 ${
                            formData.dietPreference === diet.id ? diet.color : "text-muted-foreground"
                          }`} />
                          <span className={`font-medium ${
                            formData.dietPreference === diet.id ? "text-foreground" : "text-muted-foreground"
                          }`}>{diet.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Budget Slider */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-foreground">Daily Food Budget (Extra)</Label>
                      <span className="text-xl font-bold text-primary">Rs. {formData.budget}</span>
                    </div>
                    <Slider
                      value={[formData.budget]}
                      onValueChange={(value) => setFormData({ ...formData, budget: value[0] })}
                      min={50}
                      max={500}
                      step={10}
                      className="py-4"
                    />
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Rs. 50</span>
                      <span>Rs. 500</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      This is your daily budget for extra food items like protein shakes, eggs, fruits, etc.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 5: Summary */}
            {step === 5 && (
              <motion.div
                key="step-5"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
                className="space-y-8"
              >
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-foreground mb-2">Review Your Profile</h2>
                  <p className="text-muted-foreground">Make sure everything looks correct</p>
                </div>

                <div className="p-6 rounded-2xl bg-card border border-border space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-secondary/50">
                      <p className="text-sm text-muted-foreground">Goal</p>
                      <p className="text-lg font-semibold text-foreground capitalize">
                        {formData.goal?.replace("-", " ")}
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-secondary/50">
                      <p className="text-sm text-muted-foreground">Age / Gender</p>
                      <p className="text-lg font-semibold text-foreground capitalize">
                        {formData.age} / {formData.gender}
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-secondary/50">
                      <p className="text-sm text-muted-foreground">Weight / Height</p>
                      <p className="text-lg font-semibold text-foreground">
                        {formData.weight}kg / {formData.height}cm
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-secondary/50">
                      <p className="text-sm text-muted-foreground">Activity Level</p>
                      <p className="text-lg font-semibold text-foreground capitalize">
                        {formData.activityLevel}
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-secondary/50">
                      <p className="text-sm text-muted-foreground">Living</p>
                      <p className="text-lg font-semibold text-foreground capitalize">
                        {formData.living}
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-secondary/50">
                      <p className="text-sm text-muted-foreground">Diet Preference</p>
                      <p className="text-lg font-semibold text-foreground capitalize">
                        {formData.dietPreference}
                      </p>
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-primary/10 border border-primary/30">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-primary">Daily Extra Budget</p>
                      <p className="text-xl font-bold text-primary">Rs. {formData.budget}</p>
                    </div>
                  </div>
                </div>

                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center gap-4 py-8"
                  >
                    <div className="relative">
                      <Loader2 className="w-12 h-12 text-primary animate-spin" />
                      <Sparkles className="w-6 h-6 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                    </div>
                    <p className="text-muted-foreground animate-pulse">
                      AI is crafting your personalized diet plan...
                    </p>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer with Actions */}
      <footer className="sticky bottom-0 backdrop-blur-md bg-background/80 border-t border-border p-4">
        <div className="container mx-auto flex gap-4 max-w-2xl">
          <Button
            variant="outline"
            onClick={handlePrev}
            className="flex-1 border-border text-foreground hover:bg-secondary"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <Button
            onClick={handleNext}
            disabled={!canProceed() || isLoading}
            className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {step === totalSteps ? (
              isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate Plan
                </>
              )
            ) : (
              <>
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
        </div>
      </footer>
    </div>
  )
}
