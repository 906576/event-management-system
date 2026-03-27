"use client"

// Login Page
// User authentication login form

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { LoginForm } from "@/components/auth-forms"
import { Spinner } from "@/components/ui/spinner"
import { Calendar } from "lucide-react"
import Link from "next/link"

export default function LoginPage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  // Redirect if already logged in
  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard")
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Spinner className="h-8 w-8" />
      </main>
    )
  }

  if (user) {
    return null
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      {/* Logo */}
      <Link href="/" className="mb-8 flex items-center gap-2">
        <Calendar className="h-10 w-10 text-primary" />
        <span className="text-2xl font-bold text-foreground">CampusEvents</span>
      </Link>

      <LoginForm />

      <p className="mt-8 text-center text-sm text-muted-foreground">
        Demo Admin: admin@college.edu (set up Firebase first)
      </p>
    </main>
  )
}
