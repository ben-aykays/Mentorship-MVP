import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { BookOpen, Calendar, CheckCircle, Clock, Award, Upload, LogOut } from "lucide-react"
import Link from "next/link"
import { SignOutButton } from "@/components/sign-out-button"

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get user profile
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", data.user.id).single()

  // Get lessons
  const { data: lessons } = await supabase.from("lessons").select("*").eq("is_published", true).order("day_number")

  // Get user submissions
  const { data: submissions } = await supabase.from("daily_submissions").select("lesson_id").eq("user_id", data.user.id)

  // Get final project
  const { data: finalProject } = await supabase.from("final_projects").select("*").eq("user_id", data.user.id).single()

  // Get certificate
  const { data: certificate } = await supabase.from("certificates").select("*").eq("user_id", data.user.id).single()

  const submittedLessonIds = new Set(submissions?.map((s) => s.lesson_id) || [])
  const completedLessons = lessons?.filter((lesson) => submittedLessonIds.has(lesson.id)) || []
  const progressPercentage = lessons ? Math.round((completedLessons.length / lessons.length) * 100) : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="border-b border-white/10 bg-white/5 backdrop-blur-md">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">MentorshipMVP</span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-white">Welcome, {profile?.full_name || data.user.email}</span>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        {/* Progress Overview */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-6">Your Mentorship Journey</h1>

          <Card className="bg-white/10 backdrop-blur-md border-white/20 mb-6">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                Progress Overview
              </CardTitle>
              <CardDescription className="text-gray-300">
                Track your completion through the 8-day program
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-white">Overall Progress</span>
                  <span className="text-purple-400 font-semibold">{progressPercentage}%</span>
                </div>
                <Progress value={progressPercentage} className="h-3" />
                <div className="flex justify-between text-sm text-gray-300">
                  <span>
                    {completedLessons.length} of {lessons?.length || 0} lessons completed
                  </span>
                  <span>{lessons?.length ? lessons.length - completedLessons.length : 0} remaining</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Link href="/lessons">
            <Card className="bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/15 transition-colors cursor-pointer">
              <CardContent className="p-6 text-center">
                <BookOpen className="w-8 h-8 text-purple-400 mx-auto mb-3" />
                <h3 className="text-white font-semibold mb-2">View Lessons</h3>
                <p className="text-gray-300 text-sm">Access daily lessons and content</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/submissions">
            <Card className="bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/15 transition-colors cursor-pointer">
              <CardContent className="p-6 text-center">
                <Upload className="w-8 h-8 text-purple-400 mx-auto mb-3" />
                <h3 className="text-white font-semibold mb-2">Daily Submissions</h3>
                <p className="text-gray-300 text-sm">Submit your daily progress</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/final-project">
            <Card className="bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/15 transition-colors cursor-pointer">
              <CardContent className="p-6 text-center">
                <Award className="w-8 h-8 text-purple-400 mx-auto mb-3" />
                <h3 className="text-white font-semibold mb-2">Final Project</h3>
                <p className="text-gray-300 text-sm">Submit your capstone project</p>
              </CardContent>
            </Card>
          </Link>

          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardContent className="p-6 text-center">
              <CheckCircle className={`w-8 h-8 mx-auto mb-3 ${certificate ? "text-green-400" : "text-gray-400"}`} />
              <h3 className="text-white font-semibold mb-2">Certificate</h3>
              <p className="text-gray-300 text-sm">
                {certificate ? "Certificate earned!" : "Complete program to earn"}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Current Status */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Recent Lessons */}
          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Recent Lessons</CardTitle>
              <CardDescription className="text-gray-300">Your progress through the curriculum</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {lessons?.slice(0, 5).map((lesson) => (
                  <div key={lesson.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          submittedLessonIds.has(lesson.id) ? "bg-green-600" : "bg-gray-600"
                        }`}
                      >
                        {submittedLessonIds.has(lesson.id) ? (
                          <CheckCircle className="w-4 h-4 text-white" />
                        ) : (
                          <Clock className="w-4 h-4 text-white" />
                        )}
                      </div>
                      <div>
                        <p className="text-white font-medium">
                          Day {lesson.day_number}: {lesson.title}
                        </p>
                        <p className="text-gray-400 text-sm">{lesson.description}</p>
                      </div>
                    </div>
                    <Badge variant={submittedLessonIds.has(lesson.id) ? "default" : "secondary"}>
                      {submittedLessonIds.has(lesson.id) ? "Complete" : "Pending"}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Project Status */}
          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Project Status</CardTitle>
              <CardDescription className="text-gray-300">Your final project and certification</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg bg-white/5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-medium">Final Project</span>
                  <Badge variant={finalProject ? "default" : "secondary"}>
                    {finalProject ? "Submitted" : "Not Started"}
                  </Badge>
                </div>
                {finalProject ? (
                  <div>
                    <p className="text-gray-300 text-sm mb-2">{finalProject.title}</p>
                    <Badge variant={finalProject.is_approved ? "default" : "secondary"}>
                      {finalProject.is_approved ? "Approved" : "Under Review"}
                    </Badge>
                  </div>
                ) : (
                  <p className="text-gray-400 text-sm">Complete all lessons to unlock final project</p>
                )}
              </div>

              <div className="p-4 rounded-lg bg-white/5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-medium">Certificate</span>
                  <Badge variant={certificate ? "default" : "secondary"}>{certificate ? "Issued" : "Pending"}</Badge>
                </div>
                <p className="text-gray-400 text-sm">
                  {certificate
                    ? "Congratulations! Your certificate is ready."
                    : "Complete and get approval for your final project to earn your certificate"}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
