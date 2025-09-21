import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Users, FileText, Award, Settings, BarChart3, CheckCircle, Clock } from "lucide-react"
import Link from "next/link"

export default async function AdminDashboardPage() {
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

  // Get statistics
  const { data: users } = await supabase.from("profiles").select("id, role").neq("role", "admin")

  const { data: submissions } = await supabase.from("daily_submissions").select("id")

  const { data: finalProjects } = await supabase.from("final_projects").select("id, is_approved")

  const { data: certificates } = await supabase.from("certificates").select("id")

  const { data: pendingProjects } = await supabase.from("final_projects").select("id").eq("is_approved", false)

  const totalUsers = users?.length || 0
  const totalSubmissions = submissions?.length || 0
  const totalFinalProjects = finalProjects?.length || 0
  const approvedProjects = finalProjects?.filter((p) => p.is_approved).length || 0
  const pendingProjectsCount = pendingProjects?.length || 0
  const totalCertificates = certificates?.length || 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="border-b border-white/10 bg-white/5 backdrop-blur-md">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
              <Settings className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">Admin Dashboard</span>
          </div>
          <Link href="/dashboard">
            <Button variant="ghost" className="text-white hover:bg-white/10">
              Student View
            </Button>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-4">Admin Dashboard</h1>
          <p className="text-gray-300 text-lg">
            Manage the mentorship program, review submissions, and track progress.
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm">Total Students</p>
                  <p className="text-2xl font-bold text-white">{totalUsers}</p>
                </div>
                <Users className="w-8 h-8 text-purple-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm">Daily Submissions</p>
                  <p className="text-2xl font-bold text-white">{totalSubmissions}</p>
                </div>
                <FileText className="w-8 h-8 text-purple-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm">Final Projects</p>
                  <p className="text-2xl font-bold text-white">
                    {approvedProjects}/{totalFinalProjects}
                  </p>
                </div>
                <Award className="w-8 h-8 text-purple-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm">Certificates Issued</p>
                  <p className="text-2xl font-bold text-white">{totalCertificates}</p>
                </div>
                <BarChart3 className="w-8 h-8 text-purple-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Link href="/admin/users">
            <Card className="bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/15 transition-colors cursor-pointer">
              <CardContent className="p-6 text-center">
                <Users className="w-12 h-12 text-purple-400 mx-auto mb-4" />
                <h3 className="text-white font-semibold mb-2">Manage Users</h3>
                <p className="text-gray-300 text-sm">View and manage student accounts</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/submissions">
            <Card className="bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/15 transition-colors cursor-pointer">
              <CardContent className="p-6 text-center">
                <FileText className="w-12 h-12 text-purple-400 mx-auto mb-4" />
                <h3 className="text-white font-semibold mb-2">Review Submissions</h3>
                <p className="text-gray-300 text-sm">Monitor daily progress submissions</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/projects">
            <Card className="bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/15 transition-colors cursor-pointer">
              <CardContent className="p-6 text-center">
                <Award className="w-12 h-12 text-purple-400 mx-auto mb-4" />
                <h3 className="text-white font-semibold mb-2">Final Projects</h3>
                <p className="text-gray-300 text-sm">Review and approve final projects</p>
                {pendingProjectsCount > 0 && (
                  <Badge variant="destructive" className="mt-2">
                    {pendingProjectsCount} pending
                  </Badge>
                )}
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Recent Activity */}
        <div className="grid lg:grid-cols-2 gap-8">
          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Pending Reviews</CardTitle>
              <CardDescription className="text-gray-300">Items requiring your attention</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pendingProjectsCount > 0 ? (
                  <div className="flex items-center justify-between p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                    <div className="flex items-center space-x-3">
                      <Clock className="w-5 h-5 text-yellow-400" />
                      <div>
                        <p className="text-white font-medium">Final Projects</p>
                        <p className="text-gray-400 text-sm">{pendingProjectsCount} projects awaiting review</p>
                      </div>
                    </div>
                    <Link href="/admin/projects">
                      <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-white">
                        Review
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="flex items-center space-x-3 p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                    <div>
                      <p className="text-white font-medium">All Caught Up</p>
                      <p className="text-gray-400 text-sm">No pending reviews at this time</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Program Overview</CardTitle>
              <CardDescription className="text-gray-300">Current program statistics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Active Students</span>
                  <span className="text-white font-semibold">{totalUsers}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Completion Rate</span>
                  <span className="text-white font-semibold">
                    {totalUsers > 0 ? Math.round((approvedProjects / totalUsers) * 100) : 0}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Avg. Submissions per Student</span>
                  <span className="text-white font-semibold">
                    {totalUsers > 0 ? Math.round(totalSubmissions / totalUsers) : 0}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Certificates Issued</span>
                  <span className="text-white font-semibold">{totalCertificates}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
