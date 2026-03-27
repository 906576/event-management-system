// Type definitions for the College Event Management System

export interface Event {
  id: string
  title: string
  description: string
  date: string // ISO date string
  time: string
  location: string
  category: string
  capacity: number
  registeredCount: number
  imageUrl?: string
  createdAt: string
  updatedAt: string
}

export interface Registration {
  id: string
  eventId: string
  userId: string
  userEmail: string
  userName: string
  registeredAt: string
}

export interface User {
  uid: string
  email: string
  displayName: string
  isAdmin: boolean
  createdAt: string
}

// Admin email for access control
export const ADMIN_EMAIL = "admin@college.edu"

// Event categories
export const EVENT_CATEGORIES = [
  "Academic",
  "Cultural",
  "Sports",
  "Workshop",
  "Seminar",
  "Club Activity",
  "Career Fair",
  "Social",
] as const

export type EventCategory = (typeof EVENT_CATEGORIES)[number]
