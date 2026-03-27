"use client"

// Event Details Page
// Displays full event information and registration

import { useEffect, useState, use } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { getEventById, registerForEvent, getUserEventRegistration, cancelRegistration } from "@/services/event-service"
import { dummyEvents } from "@/lib/dummy-data"
import type { Event, Registration } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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
import { Calendar, Clock, MapPin, Users, ArrowLeft, CheckCircle, AlertCircle } from "lucide-react"

export default function EventDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [event, setEvent] = useState<Event | null>(null)
  const [registration, setRegistration] = useState<Registration | null>(null)
  const [loading, setLoading] = useState(true)
  const [registering, setRegistering] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  useEffect(() => {
    async function fetchEvent() {
      try {
        // Try to fetch from Firebase
        const fetchedEvent = await getEventById(id)
        if (fetchedEvent) {
          setEvent(fetchedEvent)
        } else if (id.startsWith("demo-")) {
          // Use dummy data for demo events
          const demoIndex = parseInt(id.replace("demo-", ""))
          if (demoIndex >= 0 && demoIndex < dummyEvents.length) {
            setEvent({ ...dummyEvents[demoIndex], id })
          }
        }
      } catch {
        // Fallback to dummy data
        if (id.startsWith("demo-")) {
          const demoIndex = parseInt(id.replace("demo-", ""))
          if (demoIndex >= 0 && demoIndex < dummyEvents.length) {
            setEvent({ ...dummyEvents[demoIndex], id })
          }
        }
      } finally {
        setLoading(false)
      }
    }
    fetchEvent()
  }, [id])

  // Check if user is registered
  useEffect(() => {
    async function checkRegistration() {
      if (user && event && !id.startsWith("demo-")) {
        try {
          const reg = await getUserEventRegistration(event.id, user.uid)
          setRegistration(reg)
        } catch {
          // Ignore errors for demo events
        }
      }
    }
    checkRegistration()
  }, [user, event, id])

  const handleRegister = async () => {
    if (!user) {
      router.push(`/login?redirect=/events/${id}`)
      return
    }

    if (!event || id.startsWith("demo-")) {
      setMessage({ type: "error", text: "Cannot register for demo events. Please configure Firebase." })
      return
    }

    setRegistering(true)
    setMessage(null)

    try {
      await registerForEvent(
        event.id,
        user.uid,
        user.email || "",
        user.displayName || "Anonymous"
      )
      setRegistration({
        id: "temp",
        eventId: event.id,
        userId: user.uid,
        userEmail: user.email || "",
        userName: user.displayName || "Anonymous",
        registeredAt: new Date().toISOString(),
      })
      setEvent({ ...event, registeredCount: event.registeredCount + 1 })
      setMessage({ type: "success", text: "Successfully registered for the event!" })
    } catch (err) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Failed to register" })
    } finally {
      setRegistering(false)
    }
  }

  const handleCancelRegistration = async () => {
    if (!registration || !event) return

    setCancelling(true)
    setMessage(null)

    try {
      await cancelRegistration(registration.id, event.id)
      setRegistration(null)
      setEvent({ ...event, registeredCount: event.registeredCount - 1 })
      setMessage({ type: "success", text: "Registration cancelled successfully" })
    } catch (err) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Failed to cancel registration" })
    } finally {
      setCancelling(false)
    }
  }

  if (loading || authLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Spinner className="h-8 w-8" />
      </main>
    )
  }

  if (!event) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-4">
        <AlertCircle className="h-16 w-16 text-muted-foreground" />
        <h1 className="mt-4 text-2xl font-bold text-foreground">Event Not Found</h1>
        <p className="mt-2 text-muted-foreground">The event you are looking for does not exist.</p>
        <Button asChild className="mt-6">
          <Link href="/events">Browse Events</Link>
        </Button>
      </main>
    )
  }

  const eventDate = new Date(event.date)
  const isUpcoming = eventDate >= new Date()
  const isFull = event.registeredCount >= event.capacity
  const spotsLeft = event.capacity - event.registeredCount
  const isDemo = id.startsWith("demo-")

  const formattedDate = eventDate.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  })

  // Get category color
  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      Academic: "bg-blue-500/20 text-blue-400 border-blue-500/30",
      Cultural: "bg-pink-500/20 text-pink-400 border-pink-500/30",
      Sports: "bg-green-500/20 text-green-400 border-green-500/30",
      Workshop: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
      Seminar: "bg-purple-500/20 text-purple-400 border-purple-500/30",
      "Club Activity": "bg-orange-500/20 text-orange-400 border-orange-500/30",
      "Career Fair": "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
      Social: "bg-red-500/20 text-red-400 border-red-500/30",
    }
    return colors[category] || "bg-muted text-muted-foreground"
  }

  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        {/* Back Button */}
        <Button variant="ghost" asChild className="mb-6">
          <Link href="/events">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Events
          </Link>
        </Button>

        {/* Event Header */}
        <div className="mb-8">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <Badge variant="outline" className={getCategoryColor(event.category)}>
              {event.category}
            </Badge>
            {!isUpcoming && (
              <Badge variant="secondary">Past Event</Badge>
            )}
            {isUpcoming && isFull && (
              <Badge variant="destructive">Full</Badge>
            )}
            {registration && (
              <Badge className="bg-primary text-primary-foreground">
                <CheckCircle className="mr-1 h-3 w-3" />
                Registered
              </Badge>
            )}
            {isDemo && (
              <Badge variant="outline" className="border-yellow-500/30 bg-yellow-500/20 text-yellow-400">
                Demo Event
              </Badge>
            )}
          </div>
          <h1 className="text-3xl font-bold text-foreground sm:text-4xl">{event.title}</h1>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>About This Event</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-muted-foreground">{event.description}</p>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Event Details Card */}
            <Card>
              <CardHeader>
                <CardTitle>Event Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground">{formattedDate}</p>
                    <p className="text-sm text-muted-foreground">Date</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground">{event.time}</p>
                    <p className="text-sm text-muted-foreground">Time</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground">{event.location}</p>
                    <p className="text-sm text-muted-foreground">Location</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground">
                      {event.registeredCount} / {event.capacity}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {isUpcoming && !isFull ? `${spotsLeft} spots remaining` : "Registrations"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Registration Card */}
            <Card>
              <CardHeader>
                <CardTitle>Registration</CardTitle>
                <CardDescription>
                  {isUpcoming
                    ? registration
                      ? "You are registered for this event"
                      : isFull
                        ? "This event is at full capacity"
                        : "Secure your spot now"
                    : "This event has already passed"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {message && (
                  <div
                    className={`mb-4 rounded-lg p-3 text-sm ${
                      message.type === "success"
                        ? "bg-green-500/20 text-green-400"
                        : "bg-destructive/20 text-destructive"
                    }`}
                  >
                    {message.text}
                  </div>
                )}

                {isUpcoming && (
                  <>
                    {registration ? (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" className="w-full" disabled={cancelling}>
                            {cancelling ? <Spinner className="mr-2" /> : null}
                            Cancel Registration
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Cancel Registration?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to cancel your registration for this event? You can register again if spots are available.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Keep Registration</AlertDialogCancel>
                            <AlertDialogAction onClick={handleCancelRegistration}>
                              Cancel Registration
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    ) : (
                      <Button
                        className="w-full"
                        disabled={isFull || registering}
                        onClick={handleRegister}
                      >
                        {registering ? <Spinner className="mr-2" /> : null}
                        {!user
                          ? "Sign In to Register"
                          : isFull
                            ? "Event Full"
                            : registering
                              ? "Registering..."
                              : "Register Now"}
                      </Button>
                    )}
                  </>
                )}

                {!isUpcoming && (
                  <p className="text-center text-sm text-muted-foreground">
                    Registration is closed for past events
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </main>
  )
}
