import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BookOpen, CheckCircle, ArrowLeft, Upload, Video } from "lucide-react"
import Link from "next/link"

interface LessonPageProps {
  params: Promise<{ id: string }>
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { id } = await params
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get the specific lesson
  const { data: lesson } = await supabase.from("lessons").select("*").eq("id", id).eq("is_published", true).single()

  if (!lesson) {
    redirect("/lessons")
  }

  // Check if user has submitted for this lesson
  const { data: submission } = await supabase
    .from("daily_submissions")
    .select("*")
    .eq("user_id", data.user.id)
    .eq("lesson_id", lesson.id)
    .single()

  // Get all lessons to check accessibility
  const { data: allLessons } = await supabase.from("lessons").select("*").eq("is_published", true).order("day_number")

  // Get user submissions to check if previous lessons are completed
  const { data: allSubmissions } = await supabase
    .from("daily_submissions")
    .select("lesson_id")
    .eq("user_id", data.user.id)

  const submittedLessonIds = new Set(allSubmissions?.map((s) => s.lesson_id) || [])
  const currentLessonIndex = allLessons?.findIndex((l) => l.id === lesson.id) || 0
  const isAccessible = currentLessonIndex === 0 || submittedLessonIds.has(allLessons?.[currentLessonIndex - 1]?.id)

  if (!isAccessible) {
    redirect("/lessons")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="border-b border-white/10 bg-white/5 backdrop-blur-md">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/lessons">
              <Button variant="ghost" className="text-white hover:bg-white/10">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Lessons
              </Button>
            </Link>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">Day {lesson.day_number}</span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {submission && (
              <Badge variant="default" className="bg-green-600">
                <CheckCircle className="w-4 h-4 mr-1" />
                Completed
              </Badge>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Lesson Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-white mb-4">{lesson.title}</h1>
            <p className="text-xl text-gray-300 mb-6">{lesson.description}</p>
          </div>

          {/* Video Section */}
          {lesson.video_url && (
            <Card className="bg-white/10 backdrop-blur-md border-white/20 mb-8">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Video className="w-5 h-5 mr-2" />
                  Lesson Video
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="aspect-video bg-black rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <Video className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-400">Video player would be embedded here</p>
                    <p className="text-sm text-gray-500 mt-2">URL: {lesson.video_url}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Lesson Content */}
          <Card className="bg-white/10 backdrop-blur-md border-white/20 mb-8">
            <CardHeader>
              <CardTitle className="text-white">Lesson Content</CardTitle>
              <CardDescription className="text-gray-300">
                Read through the material and take notes for your daily submission
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="prose prose-invert max-w-none">
                <div className="text-gray-300 leading-relaxed whitespace-pre-wrap">{lesson.content}</div>
              </div>
            </CardContent>
          </Card>

          {/* Action Section */}
          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Next Steps</CardTitle>
              <CardDescription className="text-gray-300">
                Complete your daily submission to mark this lesson as finished
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  {submission ? (
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      <span className="text-white">You've completed this lesson!</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <Upload className="w-5 h-5 text-purple-400" />
                      <span className="text-white">Ready to submit your progress?</span>
                    </div>
                  )}
                </div>
                <div className="flex space-x-3">
                  {submission ? (
                    <Link href={`/submissions?lesson=${lesson.id}`}>
                      <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 bg-transparent">
                        View Submission
                      </Button>
                    </Link>
                  ) : (
                    <Link href={`/submissions/new?lesson=${lesson.id}`}>
                      <Button className="bg-purple-600 hover:bg-purple-700 text-white">Submit Progress</Button>
                    </Link>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
