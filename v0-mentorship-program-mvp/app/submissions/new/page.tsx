"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"

// Mock lessons data for now
const mockLessons = [
  { id: "1", day_number: 1, title: "Setting Clear Goals and Expectations" },
  { id: "2", day_number: 2, title: "Effective Communication Strategies" },
  { id: "3", day_number: 3, title: "Building Trust and Rapport" },
  { id: "4", day_number: 4, title: "Providing Constructive Feedback" },
  { id: "5", day_number: 5, title: "Developing Leadership Skills" },
  { id: "6", day_number: 6, title: "Problem-Solving and Decision Making" },
  { id: "7", day_number: 7, title: "Time Management and Productivity" },
  { id: "8", day_number: 8, title: "Career Development and Growth" },
]

export default function NewSubmissionPage() {
  const [lessons, setLessons] = useState<any[]>([])
  const [selectedLesson, setSelectedLesson] = useState("")
  const [submissionType, setSubmissionType] = useState<"video" | "photo">("video")
  const [file, setFile] = useState<File | null>(null)
  const [notes, setNotes] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const router = useRouter()
  const searchParams = useSearchParams()
  const lessonParam = searchParams.get("lesson")

  useEffect(() => {
    console.log("[v0] Loading lessons...")
    setLessons(mockLessons)

    if (lessonParam && mockLessons.some((l) => l.id === lessonParam)) {
      setSelectedLesson(lessonParam)
    }
  }, [lessonParam])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedLesson || !file) return

    setIsLoading(true)
    setError(null)

    try {
      console.log("[v0] Submitting:", { selectedLesson, submissionType, fileName: file.name })

      // Simulate upload
      await new Promise((resolve) => setTimeout(resolve, 2000))

      console.log("[v0] Submission successful")
      alert("Submission successful! Your progress has been recorded.")

      // Reset form
      setSelectedLesson("")
      setFile(null)
      setNotes("")
      setSubmissionType("video")
    } catch (error: any) {
      console.log("[v0] Submission error:", error)
      setError(error.message || "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="border-b border-white/10 bg-white/5 backdrop-blur-md">
        <div className="container mx-auto px-6 py-4 flex items-center space-x-4">
          <Link
            href="/submissions"
            className="inline-flex items-center px-4 py-2 text-white hover:bg-white/10 rounded-md transition-colors"
          >
            ← Back to Submissions
          </Link>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm">📤</span>
            </div>
            <span className="text-xl font-bold text-white">New Submission</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-4">Submit Your Daily Progress</h1>
            <p className="text-gray-300 text-lg">
              Upload a video or photo showing your progress and add any notes about your learning experience.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-lg">
            <div className="p-6 border-b border-white/10">
              <h2 className="text-xl font-semibold text-white mb-2">Daily Submission Form</h2>
              <p className="text-gray-300">Complete the form below to submit your daily progress</p>
            </div>
            <div className="p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Lesson Selection */}
                <div className="space-y-2">
                  <label className="block text-white font-medium">Select Lesson</label>
                  <select
                    value={selectedLesson}
                    onChange={(e) => setSelectedLesson(e.target.value)}
                    className="w-full p-3 bg-white/10 border border-white/20 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  >
                    <option value="">Choose a lesson...</option>
                    {lessons.map((lesson) => (
                      <option key={lesson.id} value={lesson.id} className="bg-slate-800">
                        Day {lesson.day_number}: {lesson.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Submission Type */}
                <div className="space-y-3">
                  <label className="block text-white font-medium">Submission Type</label>
                  <div className="flex space-x-6">
                    <div className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id="video"
                        name="submissionType"
                        value="video"
                        checked={submissionType === "video"}
                        onChange={(e) => setSubmissionType(e.target.value as "video" | "photo")}
                        className="w-4 h-4 text-purple-600 bg-white/10 border-white/20 focus:ring-purple-500"
                      />
                      <label htmlFor="video" className="text-white flex items-center cursor-pointer">
                        🎥 Video
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id="photo"
                        name="submissionType"
                        value="photo"
                        checked={submissionType === "photo"}
                        onChange={(e) => setSubmissionType(e.target.value as "video" | "photo")}
                        className="w-4 h-4 text-purple-600 bg-white/10 border-white/20 focus:ring-purple-500"
                      />
                      <label htmlFor="photo" className="text-white flex items-center cursor-pointer">
                        📷 Photo
                      </label>
                    </div>
                  </div>
                </div>

                {/* File Upload */}
                <div className="space-y-2">
                  <label className="block text-white font-medium">
                    Upload {submissionType === "video" ? "Video" : "Photo"} File
                  </label>
                  <input
                    type="file"
                    accept={submissionType === "video" ? "video/*" : "image/*"}
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="w-full p-3 bg-white/10 border border-white/20 rounded-md text-white file:bg-purple-600 file:text-white file:border-0 file:rounded-md file:px-4 file:py-2 file:mr-4 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  />
                  {file && (
                    <p className="text-sm text-gray-300">
                      Selected: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                    </p>
                  )}
                </div>

                {/* Notes */}
                <div className="space-y-2">
                  <label className="block text-white font-medium">Notes (Optional)</label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share your thoughts, challenges, or insights from today's lesson..."
                    className="w-full p-3 bg-white/10 border border-white/20 rounded-md text-white placeholder:text-gray-400 min-h-[100px] focus:outline-none focus:ring-2 focus:ring-purple-500"
                    rows={4}
                  />
                </div>

                {error && (
                  <div className="text-red-400 text-sm bg-red-500/10 p-3 rounded-md border border-red-500/20">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-3 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={isLoading || !selectedLesson || !file}
                >
                  {isLoading ? <>⏳ Submitting...</> : <>📤 Submit Progress</>}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
