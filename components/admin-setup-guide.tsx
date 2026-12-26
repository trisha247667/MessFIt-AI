"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { 
  X, 
  Copy, 
  Check, 
  FileSpreadsheet,
  ChevronDown,
  ChevronUp,
  ExternalLink
} from "lucide-react"

interface AdminSetupGuideProps {
  onClose: () => void
}

const APPS_SCRIPT_CODE = `function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents);
    
    // Add headers if first row is empty
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Timestamp',
        'Goal',
        'Age',
        'Gender',
        'Weight (kg)',
        'Height (cm)',
        'BMI',
        'Activity Level',
        'Living',
        'Diet Preference',
        'Daily Budget (Rs)'
      ]);
    }
    
    // Calculate BMI
    var weight = parseFloat(data.weight) || 0;
    var heightCm = parseFloat(data.height) || 0;
    var bmi = heightCm > 0 ? (weight / Math.pow(heightCm/100, 2)).toFixed(1) : 'N/A';
    
    // Append the data
    sheet.appendRow([
      data.timestamp || new Date().toISOString(),
      data.goal || '',
      data.age || '',
      data.gender || '',
      data.weight || '',
      data.height || '',
      bmi,
      data.activityLevel || '',
      data.living || '',
      data.dietPreference || '',
      data.budget || ''
    ]);
    
    return ContentService.createTextOutput(JSON.stringify({success: true}))
      .setMimeType(ContentService.MimeType.JSON);
  } catch(error) {
    return ContentService.createTextOutput(JSON.stringify({success: false, error: error.toString()}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService.createTextOutput("MessFit AI Google Sheets Integration is active!");
}`

export function AdminSetupGuide({ onClose }: AdminSetupGuideProps) {
  const [copied, setCopied] = useState(false)
  const [expandedStep, setExpandedStep] = useState<number | null>(1)

  const handleCopy = () => {
    navigator.clipboard.writeText(APPS_SCRIPT_CODE)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const steps = [
    {
      title: "Create a Google Sheet",
      content: (
        <div className="space-y-3 text-sm text-muted-foreground">
          <p>1. Go to <a href="https://sheets.google.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">sheets.google.com <ExternalLink className="w-3 h-3" /></a></p>
          <p>2. Create a new blank spreadsheet</p>
          <p>3. Name it &quot;MessFit AI Submissions&quot;</p>
        </div>
      )
    },
    {
      title: "Open Apps Script Editor",
      content: (
        <div className="space-y-3 text-sm text-muted-foreground">
          <p>1. In your Google Sheet, click <strong>Extensions</strong> in the menu bar</p>
          <p>2. Select <strong>Apps Script</strong></p>
          <p>3. This will open a new tab with the script editor</p>
        </div>
      )
    },
    {
      title: "Add the Script Code",
      content: (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">Delete any existing code and paste this:</p>
          <div className="relative">
            <pre className="p-4 rounded-lg bg-secondary/50 text-xs overflow-x-auto max-h-48 border border-border">
              <code>{APPS_SCRIPT_CODE}</code>
            </pre>
            <Button
              size="sm"
              variant="outline"
              onClick={handleCopy}
              className="absolute top-2 right-2"
            >
              {copied ? (
                <Check className="w-4 h-4 text-primary" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      )
    },
    {
      title: "Deploy as Web App",
      content: (
        <div className="space-y-3 text-sm text-muted-foreground">
          <p>1. Click <strong>Deploy</strong> button (top right)</p>
          <p>2. Select <strong>New deployment</strong></p>
          <p>3. Click the gear icon and select <strong>Web app</strong></p>
          <p>4. Set &quot;Who has access&quot; to <strong>Anyone</strong></p>
          <p>5. Click <strong>Deploy</strong></p>
          <p>6. Copy the Web App URL provided</p>
        </div>
      )
    },
    {
      title: "Add URL to Environment",
      content: (
        <div className="space-y-3 text-sm text-muted-foreground">
          <p>1. In your Vercel project, go to Settings → Environment Variables</p>
          <p>2. Add a new variable:</p>
          <div className="p-3 rounded-lg bg-secondary/50 border border-border">
            <p><strong>Name:</strong> GOOGLE_SCRIPT_URL</p>
            <p><strong>Value:</strong> (paste your Web App URL)</p>
          </div>
          <p>3. Redeploy your application</p>
        </div>
      )
    }
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-card border border-border rounded-2xl shadow-xl"
      >
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between p-6 border-b border-border bg-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">Google Sheets Setup</h2>
              <p className="text-sm text-muted-foreground">Collect user data automatically</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-secondary transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Steps */}
        <div className="p-6 space-y-4">
          {steps.map((step, index) => (
            <div key={index} className="border border-border rounded-xl overflow-hidden">
              <button
                onClick={() => setExpandedStep(expandedStep === index + 1 ? null : index + 1)}
                className="w-full flex items-center justify-between p-4 text-left hover:bg-secondary/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    expandedStep === index + 1 ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                  }`}>
                    {index + 1}
                  </div>
                  <span className="font-medium text-foreground">{step.title}</span>
                </div>
                {expandedStep === index + 1 ? (
                  <ChevronUp className="w-5 h-5 text-muted-foreground" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-muted-foreground" />
                )}
              </button>
              <AnimatePresence>
                {expandedStep === index + 1 && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="p-4 pt-0 border-t border-border">
                      {step.content}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 p-6 border-t border-border bg-card">
          <Button onClick={onClose} className="w-full bg-primary text-primary-foreground">
            Got it, I&apos;ll set this up
          </Button>
        </div>
      </motion.div>
    </motion.div>
  )
}
