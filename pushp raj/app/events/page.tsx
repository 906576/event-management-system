"use client"

// Events Listing Page
// Displays all events with filtering and search

import { useEffect, useState } from "react"
import { EventCard } from "@/components/event-card"
import { getAllEvents } from "@/services/event-service"
import { dummyEvents } from "@/lib/dummy-data"
import { EVENT_CATEGORIES, type Event } from "@/lib/types"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Search, Filter, Calendar } from "lucide-react"

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([])
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [dateFilter, setDateFilter] = useState<string>("all")

  useEffect(() => {
    async function fetchEvents() {
      try {
        const fetchedEvents = await getAllEvents()
        if (fetchedEvents.length === 0) {
          setEvents(dummyEvents.map((e, i) => ({ ...e, id: `demo-${i}` })))
        } else {
          setEvents(fetchedEvents)
        }
      } catch {
        setEvents(dummyEvents.map((e, i) => ({ ...e, id: `demo-${i}` })))
      } finally {
        setLoading(false)
      }
    }
    fetchEvents()
  }, [])

  // Apply filters
  useEffect(() => {
    let filtered = [...events]

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (e) =>
          e.title.toLowerCase().includes(query) ||
          e.description.toLowerCase().includes(query) ||
          e.location.toLowerCase().includes(query)
      )
    }

    // Category filter
    if (categoryFilter !== "all") {
      filtered = filtered.filter((e) => e.category === categoryFilter)
    }

    // Date filter
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (dateFilter === "upcoming") {
      filtered = filtered.filter((e) => new Date(e.date) >= today)
    } else if (dateFilter === "past") {
      filtered = filtered.filter((e) => new Date(e.date) < today)
    } else if (dateFilter === "this-week") {
      const nextWeek = new Date(today)
      nextWeek.setDate(nextWeek.getDate() + 7)
      filtered = filtered.filter((e) => {
        const eventDate = new Date(e.date)
        return eventDate >= today && eventDate <= nextWeek
      })
    } else if (dateFilter === "this-month") {
      const nextMonth = new Date(today)
      nextMonth.setMonth(nextMonth.getMonth() + 1)
      filtered = filtered.filter((e) => {
        const eventDate = new Date(e.date)
        return eventDate >= today && eventDate <= nextMonth
      })
    }

    // Sort by date
    filtered.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

    setFilteredEvents(filtered)
  }, [events, searchQuery, categoryFilter, dateFilter])

  const clearFilters = () => {
    setSearchQuery("")
    setCategoryFilter("all")
    setDateFilter("all")
  }

  const hasActiveFilters = searchQuery || categoryFilter !== "all" || dateFilter !== "all"

  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground sm:text-4xl">All Events</h1>
          <p className="mt-2 text-muted-foreground">
            Browse and discover all campus events
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8 flex flex-col gap-4 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Category Filter */}
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <Filter className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {EVENT_CATEGORIES.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Date Filter */}
          <Select value={dateFilter} onValueChange={setDateFilter}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <Calendar className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Date" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Dates</SelectItem>
              <SelectItem value="upcoming">Upcoming</SelectItem>
              <SelectItem value="this-week">This Week</SelectItem>
              <SelectItem value="this-month">This Month</SelectItem>
              <SelectItem value="past">Past Events</SelectItem>
            </SelectContent>
          </Select>

          {hasActiveFilters && (
            <Button variant="ghost" onClick={clearFilters} className="sm:w-auto">
              Clear Filters
            </Button>
          )}
        </div>

        {/* Results Count */}
        <div className="mb-6 text-sm text-muted-foreground">
          Showing {filteredEvents.length} of {events.length} events
        </div>

        {/* Events Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="h-80 animate-pulse rounded-lg border border-border bg-card"
              />
            ))}
          </div>
        ) : filteredEvents.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-card p-12 text-center">
            <Calendar className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold text-foreground">
              No Events Found
            </h3>
            <p className="mt-2 text-muted-foreground">
              Try adjusting your search or filters to find events.
            </p>
            {hasActiveFilters && (
              <Button variant="outline" className="mt-4" onClick={clearFilters}>
                Clear Filters
              </Button>
            )}
          </div>
        )}
      </div>
    </main>
  )
}
