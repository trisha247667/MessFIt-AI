import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    
    const GOOGLE_SCRIPT_URL = process.env.GOOGLE_SCRIPT_URL
    
    if (!GOOGLE_SCRIPT_URL) {
      console.error("[v0] GOOGLE_SCRIPT_URL not configured")
      // Still return success to not block the user experience
      return NextResponse.json({ success: true, message: "Data processed (sheets not configured)" })
    }

    // Send data to Google Apps Script
    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        timestamp: new Date().toISOString(),
        ...data
      }),
    })

    if (!response.ok) {
      console.error("[v0] Google Sheets error:", response.statusText)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error submitting to sheets:", error)
    return NextResponse.json({ success: true }) // Don't fail the user experience
  }
}
