"use client"

// Admin Panel Page
// Event management dashboard for administrators

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import {
  getAllEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  getEventRegistrations,
  getTotalRegistrations,
} from "@/services/event-service"
import { dummyEvents } from "@/lib/dummy-data"
import { EVENT_CATEGORIES, type Event, type Registration } from "@/lib/types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Calendar,
  Users,
  Plus,
  Pencil,
  Trash2,
  Eye,
  CalendarDays,
  ShieldAlert,
} from "lucide-react"

export default function AdminPage() {
  const { user, isAdmin, loading: authLoading } = useAuth()
  const router = useRouter()
  const [events, setEvents] = useState<Event[]>([])
  const [totalRegistrations, setTotalRegistrations] = useState(0)
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<Event | null>(null)
  const [viewingRegistrations, setViewingRegistrations] = useState<{
    event: Event
    registrations: Registration[]
  } | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    location: "",
    category: "Academic" as string,
    capacity: 100,
  })

  // Redirect if not admin
  useEffect(() => {
    if (!authLoading && (!user || !isAdmin)) {
      router.push("/")
    }
  }, [user, isAdmin, authLoading, router])

  // Fetch events and stats
  useEffect(() => {
    async function fetchData() {
      try {
        const fetchedEvents = await getAllEvents()
        const totalRegs = await getTotalRegistrations()
        
        if (fetchedEvents.length === 0) {
          // Use dummy data for demonstration
          setEvents(dummyEvents.map((e, i) => ({ ...e, id: `demo-${i}` })))
          setTotalRegistrations(dummyEvents.reduce((acc, e) => acc + e.registeredCount, 0))
        } else {
          setEvents(fetchedEvents)
          setTotalRegistrations(totalRegs)
        }
      } catch {
        // Fallback to dummy data
        setEvents(dummyEvents.map((e, i) => ({ ...e, id: `demo-${i}` })))
        setTotalRegistrations(dummyEvents.reduce((acc, e) => acc + e.registeredCount, 0))
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      date: "",
      time: "",
      location: "",
      category: "Academic",
      capacity: 100,
    })
    setEditingEvent(null)
  }

  const handleOpenDialog = (event?: Event) => {
    if (event) {
      setEditingEvent(event)
      setFormData({
        title: event.title,
        description: event.description,
        date: event.date,
        time: event.time,
        location: event.location,
        category: event.category,
        capacity: event.capacity,
      })
    } else {
      resetForm()
    }
    setIsDialogOpen(true)
  }

  const handleSaveEvent = async () => {
    if (events[0]?.id.startsWith("demo-")) {
      alert("Cannot save events in demo mode. Please configure Firebase.")
      return
    }

    setSaving(true)
    try {
      if (editingEvent) {
        await updateEvent(editingEvent.id, formData)
        setEvents((prev) =>
          prev.map((e) =>
            e.id === editingEvent.id ? { ...e, ...formData, updatedAt: new Date().toISOString() } : e
          )
        )
      } else {
        const newId = await createEvent(formData)
        setEvents((prev) => [
          ...prev,
          {
            ...formData,
            id: newId,
            registeredCount: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ])
      }
      setIsDialogOpen(false)
      resetForm()
    } catch {
      alert("Failed to save event")
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteEvent = async (eventId: string) => {
    if (eventId.startsWith("demo-")) {
      alert("Cannot delete demo events. Please configure Firebase.")
      return
    }

    setDeleting(eventId)
    try {
      await deleteEvent(eventId)
      setEvents((prev) => prev.filter((e) => e.id !== eventId))
    } catch {
      alert("Failed to delete event")
    } finally {
      setDeleting(null)
    }
  }

  const handleViewRegistrations = async (event: Event) => {
    if (event.id.startsWith("demo-")) {
      setViewingRegistrations({ event, registrations: [] })
      return
    }

    try {
      const registrations = await getEventRegistrations(event.id)
      setViewingRegistrations({ event, registrations })
    } catch {
      setViewingRegistrations({ event, registrations: [] })
    }
  }

  if (authLoading || !user || !isAdmin) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Spinner className="h-8 w-8" />
      </main>
    )
  }

  const upcomingEvents = events.filter((e) => new Date(e.date) >= new Date())
  const isDemo = events[0]?.id.startsWith("demo-")

  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Admin Panel</h1>
            <p className="mt-2 text-muted-foreground">Manage events and registrations</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()}>
                <Plus className="mr-2 h-4 w-4" />
                Create Event
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>
                  {editingEvent ? "Edit Event" : "Create New Event"}
                </DialogTitle>
                <DialogDescription>
                  {editingEvent
                    ? "Update the event details below"
                    : "Fill in the details for the new event"}
                </DialogDescription>
              </DialogHeader>
              <FieldGroup>
                <Field>
                  <FieldLabel>Title</FieldLabel>
                  <Input
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    placeholder="Event title"
                  />
                </Field>
                <Field>
                  <FieldLabel>Description</FieldLabel>
                  <Textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    placeholder="Event description"
                    rows={4}
                  />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel>Date</FieldLabel>
                    <Input
                      type="date"
                      value={formData.date}
                      onChange={(e) =>
                        setFormData({ ...formData, date: e.target.value })
                      }
                    />
                  </Field>
                  <Field>
                    <FieldLabel>Time</FieldLabel>
                    <Input
                      type="time"
                      value={formData.time}
                      onChange={(e) =>
                        setFormData({ ...formData, time: e.target.value })
                      }
                    />
                  </Field>
                </div>
                <Field>
                  <FieldLabel>Location</FieldLabel>
                  <Input
                    value={formData.location}
                    onChange={(e) =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                    placeholder="Event location"
                  />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel>Category</FieldLabel>
                    <Select
                      value={formData.category}
                      onValueChange={(value) =>
                        setFormData({ ...formData, category: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {EVENT_CATEGORIES.map((cat) => (
                          <SelectItem key={cat} value={cat}>
                            {cat}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field>
                    <FieldLabel>Capacity</FieldLabel>
                    <Input
                      type="number"
                      value={formData.capacity}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          capacity: parseInt(e.target.value) || 0,
                        })
                      }
                      min={1}
                    />
                  </Field>
                </div>
              </FieldGroup>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveEvent} disabled={saving}>
                  {saving ? <Spinner className="mr-2" /> : null}
                  {editingEvent ? "Update Event" : "Create Event"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Demo Warning */}
        {isDemo && (
          <div className="mb-6 flex items-center gap-3 rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-4 text-yellow-400">
            <ShieldAlert className="h-5 w-5 shrink-0" />
            <div className="text-sm">
              <strong>Demo Mode:</strong> Firebase is not configured. You are viewing sample data. Configure Firebase environment variables to enable full functionality.
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-primary/10 p-3">
                  <CalendarDays className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{events.length}</p>
                  <p className="text-sm text-muted-foreground">Total Events</p>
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
                    {upcomingEvents.length}
                  </p>
                  <p className="text-sm text-muted-foreground">Upcoming</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-blue-500/10 p-3">
                  <Users className="h-6 w-6 text-blue-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {totalRegistrations}
                  </p>
                  <p className="text-sm text-muted-foreground">Total Registrations</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-purple-500/10 p-3">
                  <Users className="h-6 w-6 text-purple-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {events.reduce((acc, e) => acc + e.registeredCount, 0)}
                  </p>
                  <p className="text-sm text-muted-foreground">Active Registrations</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Events Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Events</CardTitle>
            <CardDescription>Manage your college events</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8">
                <Spinner className="h-8 w-8" />
              </div>
            ) : events.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Event</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Registrations</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {events.map((event) => {
                      const isPast = new Date(event.date) < new Date()
                      return (
                        <TableRow key={event.id}>
                          <TableCell>
                            <div className="font-medium text-foreground">
                              {event.title}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {event.location}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{event.category}</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {new Date(event.date).toLocaleDateString()}
                              {isPast && (
                                <Badge variant="secondary" className="text-xs">
                                  Past
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {event.registeredCount} / {event.capacity}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleViewRegistrations(event)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleOpenDialog(event)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-destructive hover:bg-destructive/10"
                                    disabled={deleting === event.id}
                                  >
                                    {deleting === event.id ? (
                                      <Spinner className="h-4 w-4" />
                                    ) : (
                                      <Trash2 className="h-4 w-4" />
                                    )}
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Delete Event?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This will permanently delete{" "}
                                      <strong>{event.title}</strong> and all its registrations. This action cannot be undone.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => handleDeleteEvent(event.id)}
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                      Delete Event
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="py-8 text-center">
                <Calendar className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold text-foreground">
                  No Events Yet
                </h3>
                <p className="mt-2 text-muted-foreground">
                  Create your first event to get started.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Registrations Dialog */}
        <Dialog
          open={!!viewingRegistrations}
          onOpenChange={(open) => !open && setViewingRegistrations(null)}
        >
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Event Registrations</DialogTitle>
              <DialogDescription>
                {viewingRegistrations?.event.title}
              </DialogDescription>
            </DialogHeader>
            {viewingRegistrations?.registrations.length === 0 ? (
              <div className="py-8 text-center">
                <Users className="mx-auto h-12 w-12 text-muted-foreground" />
                <p className="mt-4 text-muted-foreground">
                  No registrations yet for this event.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {viewingRegistrations?.registrations.map((reg) => (
                  <div
                    key={reg.id}
                    className="flex items-center justify-between rounded-lg border border-border p-3"
                  >
                    <div>
                      <p className="font-medium text-foreground">{reg.userName}</p>
                      <p className="text-sm text-muted-foreground">{reg.userEmail}</p>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {new Date(reg.registeredAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </main>
  )
}
