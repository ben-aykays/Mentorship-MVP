"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Award, Loader2, Upload } from "lucide-react"
import Link from "next/link"

export default function SubmitFinalProjectPage() {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [canSubmit, setCanSubmit] = useState(false)

  const router = useRouter()

  useEffect(() => {
    const checkEligibility = async () => {
      const supabase = createClient()
      const { data: user } = await supabase.auth.getUser()

      if (!user.user) {
        router.push("/auth/login")
        return
      }

      // Check if all lessons are completed
      const { data: lessons } = await supabase.from("lessons").select("id").eq("is_published", true)

      const { data: submissions } = await supabase
        .from("daily_submissions")
        .select("lesson_id")
        .eq("user_id", user.user.id)

      const submittedLessonIds = new Set(submissions?.map((s) => s.lesson_id) || [])
      const allCompleted = lessons?.every((lesson) => submittedLessonIds.has(lesson.id)) || false

      // Check if final project already exists
      const { data: existingProject } = await supabase
        .from("final_projects")
        .select("id")
        .eq("user_id", user.user.id)
        .single()

      if (!allCompleted || existingProject) {
        router.push("/final-project")
        return
      }

      setCanSubmit(true)
    }

    checkEligibility()
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !description.trim() || !file) return

    setIsLoading(true)
    setError(null)

    try {
      const supabase = createClient()
      const { data: user } = await supabase.auth.getUser()

      if (!user.user) throw new Error("Not authenticated")

      // In a real app, you would upload the file to storage first
      // For this MVP, we'll just use a placeholder URL
      const fileUrl = `final-project-${Date.now()}.${file.name.split(".").pop()}`

      const { error: insertError } = await supabase.from("final_projects").insert({
        user_id: user.user.id,
        title: title.trim(),
        description: description.trim(),
        file_url: fileUrl,
      })

      if (insertError) throw insertError

      router.push("/final-project")
    } catch (error: any) {
      setError(error.message || "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  if (!canSubmit) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-white animate-spin mx-auto mb-4" />
          <p className="text-white">Checking eligibility...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="border-b border-white/10 bg-white/5 backdrop-blur-md">
        <div className="container mx-auto px-6 py-4 flex items-center space-x-4">
          <Link href="/final-project">
            <Button variant="ghost" className="text-white hover:bg-white/10">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Final Project
            </Button>
          </Link>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
              <Award className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">Submit Final Project</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-4">Final Project Submission</h1>
            <p className="text-gray-300 text-lg">
              Submit your capstone project to complete the mentorship program and earn your certificate.
            </p>
          </div>

          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Project Details</CardTitle>
              <CardDescription className="text-gray-300">
                Provide information about your final project and upload your submission file
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Project Title */}
                <div className="space-y-2">
                  <Label className="text-white">Project Title *</Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter a descriptive title for your project"
                    className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                    required
                  />
                </div>

                {/* Project Description */}
                <div className="space-y-2">
                  <Label className="text-white">Project Description *</Label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your project, its purpose, the skills you applied, and what you learned..."
                    className="bg-white/10 border-white/20 text-white placeholder:text-gray-400 min-h-[120px]"
                    required
                  />
                  <p className="text-sm text-gray-400">
                    Explain how your project demonstrates the concepts learned throughout the program.
                  </p>
                </div>

                {/* File Upload */}
                <div className="space-y-2">
                  <Label className="text-white">Project File *</Label>
                  <Input
                    type="file"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="bg-white/10 border-white/20 text-white file:bg-purple-600 file:text-white file:border-0 file:rounded-md file:px-4 file:py-2 file:mr-4"
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.zip,.txt,.md"
                    required
                  />
                  {file && (
                    <p className="text-sm text-gray-300">
                      Selected: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                    </p>
                  )}
                  <p className="text-sm text-gray-400">
                    Accepted formats: PDF, Word documents, PowerPoint, ZIP archives, text files
                  </p>
                </div>

                {/* Guidelines */}
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                  <h3 className="text-white font-semibold mb-2">Submission Guidelines</h3>
                  <ul className="space-y-1 text-gray-300 text-sm">
                    <li>• Your project should demonstrate practical application of the program concepts</li>
                    <li>• Include clear explanations of your approach and methodology</li>
                    <li>• File size should not exceed 50MB</li>
                    <li>• Projects will be reviewed within 3-5 business days</li>
                  </ul>
                </div>

                {error && (
                  <div className="text-red-400 text-sm bg-red-500/10 p-3 rounded-md border border-red-500/20">
                    {error}
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white text-lg py-3"
                  disabled={isLoading || !title.trim() || !description.trim() || !file}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Submitting Project...
                    </>
                  ) : (
                    <>
                      <Upload className="w-5 h-5 mr-2" />
                      Submit Final Project
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
