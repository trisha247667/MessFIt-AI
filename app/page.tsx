"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { LandingPage } from "@/components/landing-page"
import { DietForm, FormData } from "@/components/diet-form"
import { ResultsDashboard } from "@/components/results-dashboard"
import { CalorieTracker } from "@/components/calorie-tracker"
import { AdminSetupGuide } from "@/components/admin-setup-guide"
import { calculateTargets } from "@/lib/nutrition"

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
  const targets = calculateTargets(formData)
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
            targetCarbs={targets.carbs}
            targetFat={targets.fat}
          />
        </motion.div>
      )}
    </AnimatePresence>
    </>
  )
}
