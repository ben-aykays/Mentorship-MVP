"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { CheckCircle, Loader2 } from "lucide-react"

interface ApproveProjectButtonProps {
  projectId: string
}

export function ApproveProjectButton({ projectId }: ApproveProjectButtonProps) {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleApprove = async () => {
    setIsLoading(true)

    try {
      const supabase = createClient()

      // Approve the project
      const { error: updateError } = await supabase
        .from("final_projects")
        .update({
          is_approved: true,
          admin_feedback:
            "Congratulations! Your final project has been approved. You have successfully completed the mentorship program.",
        })
        .eq("id", projectId)

      if (updateError) throw updateError

      // Get the project to find the user
      const { data: project } = await supabase.from("final_projects").select("user_id").eq("id", projectId).single()

      if (project) {
        // Create certificate
        await supabase.from("certificates").insert({
          user_id: project.user_id,
          certificate_url: `certificate-${project.user_id}-${Date.now()}.pdf`,
        })
      }

      router.refresh()
    } catch (error) {
      console.error("Error approving project:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Button onClick={handleApprove} className="bg-green-600 hover:bg-green-700 text-white" disabled={isLoading}>
      {isLoading ? (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          Approving...
        </>
      ) : (
        <>
          <CheckCircle className="w-4 h-4 mr-2" />
          Approve Project
        </>
      )}
    </Button>
  )
}
