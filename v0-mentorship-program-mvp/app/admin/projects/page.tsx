import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Award, CheckCircle, Clock, FileText, User } from "lucide-react"
import Link from "next/link"
import { ApproveProjectButton } from "@/components/approve-project-button"

export default async function AdminProjectsPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Check if user is admin
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).single()

  if (!profile || profile.role !== "admin") {
    redirect("/dashboard")
  }

  // Get final projects with user details
  const { data: projects } = await supabase
    .from("final_projects")
    .select(`
      *,
      profiles (
        full_name,
        email
      )
    `)
    .order("submitted_at", { ascending: false })

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="border-b border-white/10 bg-white/5 backdrop-blur-md">
        <div className="container mx-auto px-6 py-4 flex items-center space-x-4">
          <Link href="/admin">
            <Button variant="ghost" className="text-white hover:bg-white/10">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Admin
            </Button>
          </Link>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
              <Award className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">Final Projects</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-4">Final Project Reviews</h1>
          <p className="text-gray-300 text-lg">Review and approve student final projects to issue certificates.</p>
        </div>

        {projects && projects.length > 0 ? (
          <div className="grid gap-6">
            {projects.map((project: any) => (
              <Card key={project.id} className="bg-white/10 backdrop-blur-md border-white/20">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center ${
                          project.is_approved ? "bg-green-600" : "bg-yellow-600"
                        }`}
                      >
                        {project.is_approved ? (
                          <CheckCircle className="w-6 h-6 text-white" />
                        ) : (
                          <Clock className="w-6 h-6 text-white" />
                        )}
                      </div>
                      <div>
                        <CardTitle className="text-white">{project.title}</CardTitle>
                        <CardDescription className="text-gray-300">
                          <div className="flex items-center space-x-2">
                            <User className="w-4 h-4" />
                            <span>{project.profiles?.full_name || project.profiles?.email}</span>
                            <span>•</span>
                            <span>Submitted {new Date(project.submitted_at).toLocaleDateString()}</span>
                          </div>
                        </CardDescription>
                      </div>
                    </div>
                    <Badge variant={project.is_approved ? "default" : "secondary"}>
                      {project.is_approved ? "Approved" : "Pending Review"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Project Description */}
                    <div>
                      <h4 className="text-white font-medium mb-2">Project Description</h4>
                      <p className="text-gray-300 text-sm leading-relaxed">{project.description}</p>
                    </div>

                    {/* File Info */}
                    <div className="bg-black/20 rounded-lg p-4 flex items-center space-x-3">
                      <FileText className="w-8 h-8 text-gray-400" />
                      <div>
                        <p className="text-white font-medium">Project File</p>
                        <p className="text-gray-400 text-sm">{project.file_url}</p>
                      </div>
                    </div>

                    {/* Admin Feedback */}
                    {project.admin_feedback && (
                      <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                        <h4 className="text-white font-medium mb-2">Your Feedback</h4>
                        <p className="text-gray-300 text-sm leading-relaxed">{project.admin_feedback}</p>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-4 border-t border-white/10">
                      <div className="text-sm text-gray-400">Student: {project.profiles?.email}</div>
                      <div className="flex space-x-3">
                        {!project.is_approved && <ApproveProjectButton projectId={project.id} />}
                        <Button
                          variant="outline"
                          className="border-white/20 text-white hover:bg-white/10 bg-transparent"
                        >
                          View Details
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardContent className="p-12 text-center">
              <Award className="w-16 h-16 text-gray-400 mx-auto mb-6" />
              <h3 className="text-xl font-semibold text-white mb-4">No Final Projects Yet</h3>
              <p className="text-gray-300">
                Students will submit their final projects here once they complete all lessons.
              </p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
