// Event Service
// Handles all Firestore operations for events

import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
  increment,
} from "firebase/firestore"
import { db } from "@/lib/firebase"
import type { Event, Registration } from "@/lib/types"

const EVENTS_COLLECTION = "events"
const REGISTRATIONS_COLLECTION = "registrations"

// Get all events
export async function getAllEvents(): Promise<Event[]> {
  const eventsRef = collection(db, EVENTS_COLLECTION)
  const q = query(eventsRef, orderBy("date", "asc"))
  const snapshot = await getDocs(q)
  
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Event[]
}

// Get single event by ID
export async function getEventById(eventId: string): Promise<Event | null> {
  const eventRef = doc(db, EVENTS_COLLECTION, eventId)
  const eventDoc = await getDoc(eventRef)
  
  if (!eventDoc.exists()) {
    return null
  }
  
  return {
    id: eventDoc.id,
    ...eventDoc.data(),
  } as Event
}

// Create new event (Admin only)
export async function createEvent(
  eventData: Omit<Event, "id" | "registeredCount" | "createdAt" | "updatedAt">
): Promise<string> {
  const eventsRef = collection(db, EVENTS_COLLECTION)
  const docRef = await addDoc(eventsRef, {
    ...eventData,
    registeredCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  })
  
  return docRef.id
}

// Update event (Admin only)
export async function updateEvent(
  eventId: string,
  eventData: Partial<Omit<Event, "id" | "createdAt">>
): Promise<void> {
  const eventRef = doc(db, EVENTS_COLLECTION, eventId)
  await updateDoc(eventRef, {
    ...eventData,
    updatedAt: new Date().toISOString(),
  })
}

// Delete event (Admin only)
export async function deleteEvent(eventId: string): Promise<void> {
  // Delete all registrations for this event first
  const registrationsRef = collection(db, REGISTRATIONS_COLLECTION)
  const q = query(registrationsRef, where("eventId", "==", eventId))
  const snapshot = await getDocs(q)
  
  const deletePromises = snapshot.docs.map((doc) => deleteDoc(doc.ref))
  await Promise.all(deletePromises)
  
  // Delete the event
  const eventRef = doc(db, EVENTS_COLLECTION, eventId)
  await deleteDoc(eventRef)
}

// Register user for event
export async function registerForEvent(
  eventId: string,
  userId: string,
  userEmail: string,
  userName: string
): Promise<string> {
  // Check if already registered
  const existingReg = await getUserEventRegistration(eventId, userId)
  if (existingReg) {
    throw new Error("You are already registered for this event")
  }
  
  // Check event capacity
  const event = await getEventById(eventId)
  if (!event) {
    throw new Error("Event not found")
  }
  
  if (event.registeredCount >= event.capacity) {
    throw new Error("Event is at full capacity")
  }
  
  // Create registration
  const registrationsRef = collection(db, REGISTRATIONS_COLLECTION)
  const docRef = await addDoc(registrationsRef, {
    eventId,
    userId,
    userEmail,
    userName,
    registeredAt: new Date().toISOString(),
  })
  
  // Update event registration count
  const eventRef = doc(db, EVENTS_COLLECTION, eventId)
  await updateDoc(eventRef, {
    registeredCount: increment(1),
  })
  
  return docRef.id
}

// Cancel registration
export async function cancelRegistration(
  registrationId: string,
  eventId: string
): Promise<void> {
  // Delete registration
  const regRef = doc(db, REGISTRATIONS_COLLECTION, registrationId)
  await deleteDoc(regRef)
  
  // Update event registration count
  const eventRef = doc(db, EVENTS_COLLECTION, eventId)
  await updateDoc(eventRef, {
    registeredCount: increment(-1),
  })
}

// Check if user is registered for an event
export async function getUserEventRegistration(
  eventId: string,
  userId: string
): Promise<Registration | null> {
  const registrationsRef = collection(db, REGISTRATIONS_COLLECTION)
  const q = query(
    registrationsRef,
    where("eventId", "==", eventId),
    where("userId", "==", userId)
  )
  const snapshot = await getDocs(q)
  
  if (snapshot.empty) {
    return null
  }
  
  const doc = snapshot.docs[0]
  return {
    id: doc.id,
    ...doc.data(),
  } as Registration
}

// Get all registrations for a user
export async function getUserRegistrations(userId: string): Promise<Registration[]> {
  const registrationsRef = collection(db, REGISTRATIONS_COLLECTION)
  const q = query(registrationsRef, where("userId", "==", userId))
  const snapshot = await getDocs(q)
  
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Registration[]
}

// Get all registrations for an event (Admin only)
export async function getEventRegistrations(eventId: string): Promise<Registration[]> {
  const registrationsRef = collection(db, REGISTRATIONS_COLLECTION)
  const q = query(registrationsRef, where("eventId", "==", eventId))
  const snapshot = await getDocs(q)
  
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Registration[]
}

// Get total registration count (Admin only)
export async function getTotalRegistrations(): Promise<number> {
  const registrationsRef = collection(db, REGISTRATIONS_COLLECTION)
  const snapshot = await getDocs(registrationsRef)
  return snapshot.size
}
