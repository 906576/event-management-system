"use client"

// User Dashboard Page
// Displays user statistics and registered events

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useAuth } from "@/contexts/auth-context"
import { getUserRegistrations, getEventById, cancelRegistration } from "@/services/event-service"
import type { Event, Registration } from "@/lib/types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Calendar, Clock, MapPin, User, CalendarCheck, ExternalLink, Trash2 } from "lucide-react"

interface RegistrationWithEvent extends Registration {
  event: Event | null
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [registrations, setRegistrations] = useState<RegistrationWithEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState<string | null>(null)

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login")
    }
  }, [user, authLoading, router])

  // Fetch user registrations
  useEffect(() => {
    async function fetchRegistrations() {
      if (!user) return

      try {
        const userRegs = await getUserRegistrations(user.uid)
        
        // Fetch event details for each registration
        const regsWithEvents = await Promise.all(
          userRegs.map(async (reg) => {
            const event = await getEventById(reg.eventId)
            return { ...reg, event }
          })
        )
        
        // Sort by event date
        regsWithEvents.sort((a, b) => {
          if (!a.event || !b.event) return 0
          return new Date(a.event.date).getTime() - new Date(b.event.date).getTime()
        })
        
        setRegistrations(regsWithEvents)
      } catch {
        // Handle error silently
      } finally {
        setLoading(false)
      }
    }
    fetchRegistrations()
  }, [user])

  const handleCancelRegistration = async (reg: RegistrationWithEvent) => {
    if (!reg.event) return

    setCancelling(reg.id)
    try {
      await cancelRegistration(reg.id, reg.eventId)
      setRegistrations((prev) => prev.filter((r) => r.id !== reg.id))
    } catch {
      // Handle error silently
    } finally {
      setCancelling(null)
    }
  }

  if (authLoading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Spinner className="h-8 w-8" />
      </main>
    )
  }

  const upcomingRegistrations = registrations.filter(
    (r) => r.event && new Date(r.event.date) >= new Date()
  )
  const pastRegistrations = registrations.filter(
    (r) => r.event && new Date(r.event.date) < new Date()
  )

  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="mt-2 text-muted-foreground">
            Welcome back, {user.displayName || user.email}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-primary/10 p-3">
                  <CalendarCheck className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {registrations.length}
                  </p>
                  <p className="text-sm text-muted-foreground">Total Registrations</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-green-500/10 p-3">
                  <Calendar className="h-6 w-6 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {upcomingRegistrations.length}
                  </p>
                  <p className="text-sm text-muted-foreground">Upcoming Events</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-muted p-3">
                  <Clock className="h-6 w-6 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {pastRegistrations.length}
                  </p>
                  <p className="text-sm text-muted-foreground">Past Events</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-blue-500/10 p-3">
                  <User className="h-6 w-6 text-blue-500" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground truncate max-w-[150px]">
                    {user.email}
                  </p>
                  <p className="text-sm text-muted-foreground">Your Account</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Upcoming Registrations */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Upcoming Events</CardTitle>
            <CardDescription>Events you are registered for</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8">
                <Spinner className="h-8 w-8" />
              </div>
            ) : upcomingRegistrations.length > 0 ? (
              <div className="space-y-4">
                {upcomingRegistrations.map((reg) =>
                  reg.event ? (
                    <div
                      key={reg.id}
                      className="flex flex-col gap-4 rounded-lg border border-border bg-secondary/20 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline">{reg.event.category}</Badge>
                        </div>
                        <h3 className="font-semibold text-foreground">
                          {reg.event.title}
                        </h3>
                        <div className="mt-2 flex flex-wrap gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {new Date(reg.event.date).toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {reg.event.time}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {reg.event.location}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/events/${reg.eventId}`}>
                            <ExternalLink className="mr-2 h-4 w-4" />
                            View
                          </Link>
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:bg-destructive/10"
                              disabled={cancelling === reg.id}
                            >
                              {cancelling === reg.id ? (
                                <Spinner className="h-4 w-4" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Cancel Registration?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to cancel your registration for{" "}
                                <strong>{reg.event.title}</strong>?
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Keep Registration</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleCancelRegistration(reg)}
                              >
                                Cancel Registration
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  ) : null
                )}
              </div>
            ) : (
              <div className="py-8 text-center">
                <Calendar className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold text-foreground">
                  No Upcoming Events
                </h3>
                <p className="mt-2 text-muted-foreground">
                  {"You haven't registered for any upcoming events yet."}
                </p>
                <Button asChild className="mt-4">
                  <Link href="/events">Browse Events</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Past Registrations */}
        {pastRegistrations.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Past Events</CardTitle>
              <CardDescription>Events you attended</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {pastRegistrations.map((reg) =>
                  reg.event ? (
                    <div
                      key={reg.id}
                      className="flex flex-col gap-4 rounded-lg border border-border bg-muted/20 p-4 opacity-75 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="secondary">{reg.event.category}</Badge>
                          <Badge variant="outline">Attended</Badge>
                        </div>
                        <h3 className="font-semibold text-foreground">
                          {reg.event.title}
                        </h3>
                        <div className="mt-2 flex flex-wrap gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {new Date(reg.event.date).toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {reg.event.location}
                          </span>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/events/${reg.eventId}`}>
                          <ExternalLink className="mr-2 h-4 w-4" />
                          View
                        </Link>
                      </Button>
                    </div>
                  ) : null
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  )
}
