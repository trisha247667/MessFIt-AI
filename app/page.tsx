"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { LandingPage } from "@/components/landing-page"
import { DietForm, FormData } from "@/components/diet-form"
import { ResultsDashboard } from "@/components/results-dashboard"
import { CalorieTracker } from "@/components/calorie-tracker"
import { AdminSetupGuide } from "@/components/admin-setup-guide"

type AppState = "landing" | "form" | "results" | "tracker"

export default function Home() {
  const [appState, setAppState] = useState<AppState>("landing")
  const [formData, setFormData] = useState<FormData | null>(null)
  const [showSetupGuide, setShowSetupGuide] = useState(false)

  const handleGetStarted = () => {
    setAppState("form")
  }

  const handleFormComplete = (data: FormData) => {
    setFormData(data)
    setAppState("results")
  }

  const handleBackToLanding = () => {
    setAppState("landing")
  }

  const handleStartOver = () => {
    setFormData(null)
    setAppState("landing")
  }

  const handleOpenTracker = () => {
    setAppState("tracker")
  }

  const handleBackFromTracker = () => {
    setAppState("results")
  }

  // Calculate targets for tracker
  const calculateTargets = () => {
    if (!formData) return { calories: 2000, protein: 120 }
    
    const weight = parseFloat(formData.weight) || 70
    const height = parseFloat(formData.height) || 170
    const age = parseInt(formData.age) || 25
    const isMale = formData.gender === "male"
    
    const bmr = isMale 
      ? 10 * weight + 6.25 * height - 5 * age + 5
      : 10 * weight + 6.25 * height - 5 * age - 161

    const activityMultiplier = formData.activityLevel === "high" ? 1.725 : formData.activityLevel === "moderate" ? 1.55 : 1.2
    let tdee = bmr * activityMultiplier

    if (formData.goal === "fat-loss") tdee *= 0.8
    else if (formData.goal === "muscle-gain") tdee *= 1.15

    return {
      calories: Math.round(tdee),
      protein: Math.round(weight * (formData.goal === "muscle-gain" ? 2.2 : 1.6))
    }
  }

  const targets = calculateTargets()

  return (
    <>
    {showSetupGuide && (
      <AdminSetupGuide onClose={() => setShowSetupGuide(false)} />
    )}
    <AnimatePresence mode="wait">
      {appState === "landing" && (
        <motion.div
          key="landing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <LandingPage onGetStarted={handleGetStarted} onOpenSetup={() => setShowSetupGuide(true)} />
        </motion.div>
      )}

      {appState === "form" && (
        <motion.div
          key="form"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <DietForm onComplete={handleFormComplete} onBack={handleBackToLanding} />
        </motion.div>
      )}

      {appState === "results" && formData && (
        <motion.div
          key="results"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <ResultsDashboard 
            formData={formData} 
            onStartOver={handleStartOver} 
            onOpenTracker={handleOpenTracker}
          />
        </motion.div>
      )}

      {appState === "tracker" && (
        <motion.div
          key="tracker"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <CalorieTracker 
            onBack={handleBackFromTracker}
            targetCalories={targets.calories}
            targetProtein={targets.protein}
          />
        </motion.div>
      )}
    </AnimatePresence>
    </>
  )
}
