"use client"

// Event Card Component
// Displays event information in a card format

import Link from "next/link"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, Clock, MapPin, Users } from "lucide-react"
import type { Event } from "@/lib/types"

interface EventCardProps {
  event: Event
}

export function EventCard({ event }: EventCardProps) {
  const eventDate = new Date(event.date)
  const isUpcoming = eventDate >= new Date()
  const isFull = event.registeredCount >= event.capacity
  const spotsLeft = event.capacity - event.registeredCount

  // Format date
  const formattedDate = eventDate.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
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
    <Card className="group flex h-full flex-col overflow-hidden transition-all hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <Badge variant="outline" className={getCategoryColor(event.category)}>
            {event.category}
          </Badge>
          {!isUpcoming && (
            <Badge variant="secondary" className="text-muted-foreground">
              Past Event
            </Badge>
          )}
          {isUpcoming && isFull && (
            <Badge variant="destructive">Full</Badge>
          )}
        </div>
        <h3 className="line-clamp-2 text-lg font-semibold leading-tight text-foreground group-hover:text-primary transition-colors">
          {event.title}
        </h3>
      </CardHeader>

      <CardContent className="flex-1 space-y-3">
        <p className="line-clamp-2 text-sm text-muted-foreground">
          {event.description}
        </p>

        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-4 w-4 text-primary" />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4 text-primary" />
            <span>{event.time}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="h-4 w-4 text-primary" />
            <span className="line-clamp-1">{event.location}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Users className="h-4 w-4 text-primary" />
            <span>
              {event.registeredCount} / {event.capacity} registered
              {isUpcoming && !isFull && (
                <span className="text-primary"> ({spotsLeft} spots left)</span>
              )}
            </span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="pt-0">
        <Button asChild className="w-full" variant={isUpcoming ? "default" : "secondary"}>
          <Link href={`/events/${event.id}`}>
            {isUpcoming ? "View Details" : "View Event"}
          </Link>
        </Button>
      </CardFooter>
    </Card>
  )
}
