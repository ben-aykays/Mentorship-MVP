import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BookOpen, CheckCircle, Clock, ArrowLeft, Play } from "lucide-react"
import Link from "next/link"

export default async function LessonsPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get lessons
  const { data: lessons } = await supabase.from("lessons").select("*").eq("is_published", true).order("day_number")

  // Get user submissions
  const { data: submissions } = await supabase.from("daily_submissions").select("lesson_id").eq("user_id", data.user.id)

  const submittedLessonIds = new Set(submissions?.map((s) => s.lesson_id) || [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="border-b border-white/10 bg-white/5 backdrop-blur-md">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/dashboard">
              <Button variant="ghost" className="text-white hover:bg-white/10">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">Lessons</span>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-4">8-Day Mentorship Program</h1>
          <p className="text-gray-300 text-lg">
            Complete each lesson in order and submit your daily progress to unlock the next day's content.
          </p>
        </div>

        <div className="grid gap-6">
          {lessons?.map((lesson, index) => {
            const isCompleted = submittedLessonIds.has(lesson.id)
            const isAccessible = index === 0 || submittedLessonIds.has(lessons[index - 1]?.id)

            return (
              <Card
                key={lesson.id}
                className={`bg-white/10 backdrop-blur-md border-white/20 ${
                  !isAccessible ? "opacity-50" : "hover:bg-white/15"
                } transition-all`}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center ${
                          isCompleted ? "bg-green-600" : isAccessible ? "bg-purple-600" : "bg-gray-600"
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle className="w-6 h-6 text-white" />
                        ) : isAccessible ? (
                          <Play className="w-6 h-6 text-white" />
                        ) : (
                          <Clock className="w-6 h-6 text-white" />
                        )}
                      </div>
                      <div>
                        <CardTitle className="text-white">
                          Day {lesson.day_number}: {lesson.title}
                        </CardTitle>
                        <CardDescription className="text-gray-300">{lesson.description}</CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={isCompleted ? "default" : isAccessible ? "secondary" : "outline"}>
                        {isCompleted ? "Completed" : isAccessible ? "Available" : "Locked"}
                      </Badge>
                      {isAccessible && (
                        <Link href={`/lessons/${lesson.id}`}>
                          <Button className="bg-purple-600 hover:bg-purple-700 text-white">
                            {isCompleted ? "Review" : "Start Lesson"}
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                </CardHeader>
                {isAccessible && (
                  <CardContent>
                    <p className="text-gray-300 text-sm leading-relaxed">{lesson.content.substring(0, 200)}...</p>
                  </CardContent>
                )}
              </Card>
            )
          })}
        </div>
      </main>
    </div>
  )
}
