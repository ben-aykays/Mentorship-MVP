import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Upload, ArrowLeft, Video, ImageIcon, FileText } from "lucide-react"
import Link from "next/link"

export default async function SubmissionsPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get user submissions with lesson details
  const { data: submissions } = await supabase
    .from("daily_submissions")
    .select(`
      *,
      lessons (
        title,
        day_number
      )
    `)
    .eq("user_id", data.user.id)
    .order("submitted_at", { ascending: false })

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
                <Upload className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">My Submissions</span>
            </div>
          </div>
          <Link href="/submissions/new">
            <Button className="bg-purple-600 hover:bg-purple-700 text-white">
              <Upload className="w-4 h-4 mr-2" />
              New Submission
            </Button>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-4">Your Daily Submissions</h1>
          <p className="text-gray-300 text-lg">
            Track your progress through daily video and photo submissions for each lesson.
          </p>
        </div>

        {submissions && submissions.length > 0 ? (
          <div className="grid gap-6">
            {submissions.map((submission: any) => (
              <Card key={submission.id} className="bg-white/10 backdrop-blur-md border-white/20">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center">
                        {submission.submission_type === "video" ? (
                          <Video className="w-6 h-6 text-white" />
                        ) : (
                          <ImageIcon className="w-6 h-6 text-white" />
                        )}
                      </div>
                      <div>
                        <CardTitle className="text-white">
                          Day {submission.lessons?.day_number}: {submission.lessons?.title}
                        </CardTitle>
                        <CardDescription className="text-gray-300">
                          Submitted on {new Date(submission.submitted_at).toLocaleDateString()}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge variant="default" className="bg-green-600">
                      {submission.submission_type === "video" ? "Video" : "Photo"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* File Preview */}
                    <div className="bg-black/20 rounded-lg p-4 flex items-center justify-center min-h-[200px]">
                      <div className="text-center">
                        {submission.submission_type === "video" ? (
                          <Video className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        ) : (
                          <ImageIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        )}
                        <p className="text-gray-400">
                          {submission.submission_type === "video" ? "Video" : "Photo"} submission
                        </p>
                        <p className="text-sm text-gray-500 mt-2">File: {submission.file_url}</p>
                      </div>
                    </div>

                    {/* Notes */}
                    {submission.notes && (
                      <div className="bg-white/5 rounded-lg p-4">
                        <div className="flex items-center space-x-2 mb-2">
                          <FileText className="w-4 h-4 text-purple-400" />
                          <span className="text-white font-medium">Notes</span>
                        </div>
                        <p className="text-gray-300 text-sm leading-relaxed">{submission.notes}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardContent className="p-12 text-center">
              <Upload className="w-16 h-16 text-gray-400 mx-auto mb-6" />
              <h3 className="text-xl font-semibold text-white mb-4">No submissions yet</h3>
              <p className="text-gray-300 mb-6">
                Start your mentorship journey by submitting your first daily progress update.
              </p>
              <Link href="/submissions/new">
                <Button className="bg-purple-600 hover:bg-purple-700 text-white">
                  <Upload className="w-4 h-4 mr-2" />
                  Create Your First Submission
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
