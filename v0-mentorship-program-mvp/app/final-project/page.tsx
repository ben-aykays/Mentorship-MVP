import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Award, ArrowLeft, CheckCircle, Clock, AlertCircle, FileText } from "lucide-react"
import Link from "next/link"

export default async function FinalProjectPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get all lessons and user submissions to check completion
  const { data: lessons } = await supabase.from("lessons").select("*").eq("is_published", true).order("day_number")

  const { data: submissions } = await supabase.from("daily_submissions").select("lesson_id").eq("user_id", data.user.id)

  const { data: finalProject } = await supabase.from("final_projects").select("*").eq("user_id", data.user.id).single()

  const submittedLessonIds = new Set(submissions?.map((s) => s.lesson_id) || [])
  const allLessonsCompleted = lessons?.every((lesson) => submittedLessonIds.has(lesson.id)) || false

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="border-b border-white/10 bg-white/5 backdrop-blur-md">
        <div className="container mx-auto px-6 py-4 flex items-center space-x-4">
          <Link href="/dashboard">
            <Button variant="ghost" className="text-white hover:bg-white/10">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
              <Award className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">Final Project</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-4">Capstone Project Submission</h1>
            <p className="text-gray-300 text-lg">
              Complete your mentorship journey by submitting a final project that demonstrates your learning and growth.
            </p>
          </div>

          {/* Prerequisites Check */}
          <Card className="bg-white/10 backdrop-blur-md border-white/20 mb-8">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <CheckCircle className="w-5 h-5 mr-2" />
                Prerequisites
              </CardTitle>
              <CardDescription className="text-gray-300">
                Complete all daily lessons before submitting your final project
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      allLessonsCompleted ? "bg-green-600" : "bg-yellow-600"
                    }`}
                  >
                    {allLessonsCompleted ? (
                      <CheckCircle className="w-4 h-4 text-white" />
                    ) : (
                      <Clock className="w-4 h-4 text-white" />
                    )}
                  </div>
                  <div>
                    <p className="text-white font-medium">
                      {submittedLessonIds.size} of {lessons?.length || 0} lessons completed
                    </p>
                    <p className="text-gray-400 text-sm">
                      {allLessonsCompleted
                        ? "All lessons completed! You can now submit your final project."
                        : "Complete all daily lessons to unlock final project submission."}
                    </p>
                  </div>
                </div>
                <Badge variant={allLessonsCompleted ? "default" : "secondary"}>
                  {allLessonsCompleted ? "Ready" : "Pending"}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Project Status */}
          {finalProject ? (
            <Card className="bg-white/10 backdrop-blur-md border-white/20 mb-8">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Award className="w-5 h-5 mr-2" />
                  Your Final Project
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Submitted on {new Date(finalProject.submitted_at).toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-white font-semibold text-lg mb-2">{finalProject.title}</h3>
                    <p className="text-gray-300">{finalProject.description}</p>
                  </div>

                  <div className="bg-black/20 rounded-lg p-4 flex items-center justify-center min-h-[150px]">
                    <div className="text-center">
                      <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-400">Project file submitted</p>
                      <p className="text-sm text-gray-500 mt-2">File: {finalProject.file_url}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          finalProject.is_approved ? "bg-green-600" : "bg-yellow-600"
                        }`}
                      >
                        {finalProject.is_approved ? (
                          <CheckCircle className="w-4 h-4 text-white" />
                        ) : (
                          <Clock className="w-4 h-4 text-white" />
                        )}
                      </div>
                      <div>
                        <p className="text-white font-medium">
                          {finalProject.is_approved ? "Project Approved" : "Under Review"}
                        </p>
                        <p className="text-gray-400 text-sm">
                          {finalProject.is_approved
                            ? "Congratulations! Your project has been approved."
                            : "Your project is being reviewed by our mentors."}
                        </p>
                      </div>
                    </div>
                    <Badge variant={finalProject.is_approved ? "default" : "secondary"}>
                      {finalProject.is_approved ? "Approved" : "Pending"}
                    </Badge>
                  </div>

                  {finalProject.admin_feedback && (
                    <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <FileText className="w-4 h-4 text-blue-400" />
                        <span className="text-white font-medium">Mentor Feedback</span>
                      </div>
                      <p className="text-gray-300 text-sm leading-relaxed">{finalProject.admin_feedback}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : (
            /* Project Submission Form */
            <Card className="bg-white/10 backdrop-blur-md border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Submit Your Final Project</CardTitle>
                <CardDescription className="text-gray-300">
                  Upload your capstone project that showcases what you've learned throughout the program
                </CardDescription>
              </CardHeader>
              <CardContent>
                {allLessonsCompleted ? (
                  <div className="space-y-6">
                    <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <CheckCircle className="w-5 h-5 text-green-400" />
                        <span className="text-white font-medium">Ready to Submit</span>
                      </div>
                      <p className="text-gray-300 text-sm">
                        You've completed all daily lessons! You can now submit your final project to complete the
                        mentorship program.
                      </p>
                    </div>

                    <div className="bg-white/5 rounded-lg p-6">
                      <h3 className="text-white font-semibold mb-4">Project Requirements</h3>
                      <ul className="space-y-2 text-gray-300 text-sm">
                        <li className="flex items-start space-x-2">
                          <span className="text-purple-400 mt-1">•</span>
                          <span>
                            Create a project that demonstrates the skills and concepts learned throughout the 8-day
                            program
                          </span>
                        </li>
                        <li className="flex items-start space-x-2">
                          <span className="text-purple-400 mt-1">•</span>
                          <span>
                            Include a clear title and description explaining your project's purpose and approach
                          </span>
                        </li>
                        <li className="flex items-start space-x-2">
                          <span className="text-purple-400 mt-1">•</span>
                          <span>Submit your project file (document, presentation, code, or other relevant format)</span>
                        </li>
                        <li className="flex items-start space-x-2">
                          <span className="text-purple-400 mt-1">•</span>
                          <span>
                            Your project will be reviewed by our mentors and feedback will be provided within 3-5
                            business days
                          </span>
                        </li>
                      </ul>
                    </div>

                    <Link href="/final-project/submit">
                      <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white text-lg py-3">
                        <Award className="w-5 h-5 mr-2" />
                        Submit Final Project
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <AlertCircle className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-4">Complete All Lessons First</h3>
                    <p className="text-gray-300 mb-6">
                      You need to complete all {lessons?.length || 0} daily lessons before you can submit your final
                      project.
                    </p>
                    <Link href="/lessons">
                      <Button className="bg-purple-600 hover:bg-purple-700 text-white">Continue Learning</Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}
