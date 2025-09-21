import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Users, Mail, Calendar, Award } from "lucide-react"
import Link from "next/link"

export default async function AdminUsersPage() {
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

  // Get all users with their progress
  const { data: users } = await supabase
    .from("profiles")
    .select(`
      *,
      daily_submissions (count),
      final_projects (is_approved),
      certificates (id)
    `)
    .neq("role", "admin")
    .order("created_at", { ascending: false })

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
              <Users className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">Manage Users</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-4">Student Management</h1>
          <p className="text-gray-300 text-lg">Monitor student progress and manage user accounts.</p>
        </div>

        {users && users.length > 0 ? (
          <div className="grid gap-6">
            {users.map((user: any) => {
              const submissionCount = user.daily_submissions?.[0]?.count || 0
              const hasProject = user.final_projects?.length > 0
              const projectApproved = hasProject && user.final_projects[0]?.is_approved
              const hasCertificate = user.certificates?.length > 0

              return (
                <Card key={user.id} className="bg-white/10 backdrop-blur-md border-white/20">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center">
                          <Users className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-white">{user.full_name || "No name provided"}</CardTitle>
                          <CardDescription className="text-gray-300">
                            <div className="flex items-center space-x-2">
                              <Mail className="w-4 h-4" />
                              <span>{user.email}</span>
                              <span>•</span>
                              <Calendar className="w-4 h-4" />
                              <span>Joined {new Date(user.created_at).toLocaleDateString()}</span>
                            </div>
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {hasCertificate && (
                          <Badge variant="default" className="bg-green-600">
                            <Award className="w-3 h-3 mr-1" />
                            Certified
                          </Badge>
                        )}
                        <Badge variant="secondary">{user.role}</Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="bg-white/5 rounded-lg p-4 text-center">
                        <p className="text-2xl font-bold text-white">{submissionCount}</p>
                        <p className="text-gray-400 text-sm">Daily Submissions</p>
                      </div>
                      <div className="bg-white/5 rounded-lg p-4 text-center">
                        <p className="text-2xl font-bold text-white">{hasProject ? "1" : "0"}</p>
                        <p className="text-gray-400 text-sm">Final Project</p>
                        {hasProject && (
                          <Badge variant={projectApproved ? "default" : "secondary"} className="mt-1">
                            {projectApproved ? "Approved" : "Pending"}
                          </Badge>
                        )}
                      </div>
                      <div className="bg-white/5 rounded-lg p-4 text-center">
                        <p className="text-2xl font-bold text-white">{hasCertificate ? "1" : "0"}</p>
                        <p className="text-gray-400 text-sm">Certificate</p>
                        {hasCertificate && (
                          <Badge variant="default" className="mt-1 bg-green-600">
                            Issued
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardContent className="p-12 text-center">
              <Users className="w-16 h-16 text-gray-400 mx-auto mb-6" />
              <h3 className="text-xl font-semibold text-white mb-4">No Students Yet</h3>
              <p className="text-gray-300">Students will appear here once they sign up for the program.</p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
