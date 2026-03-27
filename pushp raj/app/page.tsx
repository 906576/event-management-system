"use client"

// Homepage
// Landing page with featured events and hero section

import Link from "next/link"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { EventCard } from "@/components/event-card"
import { getAllEvents } from "@/services/event-service"
import { dummyEvents } from "@/lib/dummy-data"
import type { Event } from "@/lib/types"
import { Calendar, Users, MapPin, ArrowRight, Sparkles } from "lucide-react"

export default function HomePage() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchEvents() {
      try {
        const fetchedEvents = await getAllEvents()
        // If no events in database, use dummy data for demonstration
        if (fetchedEvents.length === 0) {
          setEvents(dummyEvents.map((e, i) => ({ ...e, id: `demo-${i}` })))
        } else {
          setEvents(fetchedEvents)
        }
      } catch {
        // Use dummy data if Firebase is not configured
        setEvents(dummyEvents.map((e, i) => ({ ...e, id: `demo-${i}` })))
      } finally {
        setLoading(false)
      }
    }
    fetchEvents()
  }, [])

  // Get upcoming events (limit to 6)
  const upcomingEvents = events
    .filter((e) => new Date(e.date) >= new Date())
    .slice(0, 6)

  // Stats
  const totalEvents = events.length
  const totalRegistrations = events.reduce((acc, e) => acc + e.registeredCount, 0)
  const totalLocations = new Set(events.map((e) => e.location.split(",")[0])).size

  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-background to-secondary/20 px-4 py-20 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(120,200,180,0.1),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(120,200,180,0.05),transparent_50%)]" />
        
        <div className="relative mx-auto max-w-7xl">
          <div className="flex flex-col items-center text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-2 text-sm text-primary">
              <Sparkles className="h-4 w-4" />
              <span>Discover Amazing Campus Events</span>
            </div>
            
            <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-7xl">
              Your Gateway to
              <span className="block text-primary">Campus Life</span>
            </h1>
            
            <p className="mt-6 max-w-2xl text-pretty text-lg text-muted-foreground sm:text-xl">
              Discover, register, and participate in exciting college events. From academic symposiums to cultural festivals, find your next experience here.
            </p>
            
            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Button size="lg" asChild className="gap-2">
                <Link href="/events">
                  Browse Events
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/signup">Create Account</Link>
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-20 grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div className="flex flex-col items-center rounded-lg border border-border bg-card/50 p-6 backdrop-blur">
              <Calendar className="h-10 w-10 text-primary" />
              <span className="mt-4 text-3xl font-bold text-foreground">{totalEvents}+</span>
              <span className="mt-1 text-sm text-muted-foreground">Campus Events</span>
            </div>
            <div className="flex flex-col items-center rounded-lg border border-border bg-card/50 p-6 backdrop-blur">
              <Users className="h-10 w-10 text-primary" />
              <span className="mt-4 text-3xl font-bold text-foreground">{totalRegistrations.toLocaleString()}+</span>
              <span className="mt-1 text-sm text-muted-foreground">Registrations</span>
            </div>
            <div className="flex flex-col items-center rounded-lg border border-border bg-card/50 p-6 backdrop-blur">
              <MapPin className="h-10 w-10 text-primary" />
              <span className="mt-4 text-3xl font-bold text-foreground">{totalLocations}+</span>
              <span className="mt-1 text-sm text-muted-foreground">Venues</span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Events Section */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 flex flex-col items-center text-center">
            <h2 className="text-3xl font-bold text-foreground sm:text-4xl">
              Upcoming Events
            </h2>
            <p className="mt-4 max-w-2xl text-muted-foreground">
              {"Don't miss out on these exciting upcoming events. Register now to secure your spot!"}
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="h-80 animate-pulse rounded-lg border border-border bg-card"
                />
              ))}
            </div>
          ) : upcomingEvents.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {upcomingEvents.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
              <div className="mt-12 text-center">
                <Button variant="outline" size="lg" asChild>
                  <Link href="/events">
                    View All Events
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </>
          ) : (
            <div className="rounded-lg border border-border bg-card p-12 text-center">
              <Calendar className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold text-foreground">
                No Upcoming Events
              </h3>
              <p className="mt-2 text-muted-foreground">
                Check back soon for new events!
              </p>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="border-t border-border bg-secondary/20 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-bold text-foreground sm:text-4xl">
            Ready to Get Involved?
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Create an account to register for events, track your participation, and never miss out on campus activities.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <Button size="lg" asChild>
              <Link href="/signup">Get Started Free</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl text-center text-sm text-muted-foreground">
          <p>College Event Management System - Built for educational purposes</p>
          <p className="mt-2">Admin access: Use admin@college.edu to access admin panel</p>
        </div>
      </footer>
    </main>
  )
}
