// Sample dummy data for the College Event Management System
// This data is used for initial demonstration and testing

import type { Event } from "./types"

export const dummyEvents: Omit<Event, "id">[] = [
  {
    title: "Annual Tech Symposium 2026",
    description:
      "Join us for the biggest tech event of the year featuring keynote speakers from leading tech companies, hands-on workshops, and networking opportunities. Learn about the latest trends in AI, blockchain, and cloud computing.",
    date: "2026-04-15",
    time: "09:00",
    location: "Main Auditorium, Building A",
    category: "Academic",
    capacity: 500,
    registeredCount: 234,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    title: "Spring Cultural Festival",
    description:
      "Experience the vibrant cultures of our diverse student body through music, dance, food, and art. This three-day festival celebrates unity in diversity with performances from cultural clubs and student organizations.",
    date: "2026-04-20",
    time: "10:00",
    location: "Campus Green & Student Center",
    category: "Cultural",
    capacity: 1000,
    registeredCount: 567,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    title: "Inter-College Basketball Championship",
    description:
      "Cheer for your team as they compete against rival colleges in this exciting basketball tournament. The championship features 8 teams battling for the trophy over two days of intense competition.",
    date: "2026-04-25",
    time: "14:00",
    location: "Sports Complex, Indoor Stadium",
    category: "Sports",
    capacity: 2000,
    registeredCount: 1234,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    title: "Web Development Workshop",
    description:
      "A hands-on workshop covering modern web development with React, Next.js, and Tailwind CSS. Perfect for beginners and intermediate developers looking to enhance their skills. Laptops required.",
    date: "2026-05-02",
    time: "13:00",
    location: "Computer Lab 3, IT Building",
    category: "Workshop",
    capacity: 50,
    registeredCount: 42,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    title: "Career Fair 2026",
    description:
      "Connect with over 50 companies looking to hire fresh graduates and interns. Bring your resume and dress professionally. Industries represented include tech, finance, healthcare, and more.",
    date: "2026-05-10",
    time: "10:00",
    location: "Convention Center, Hall B",
    category: "Career Fair",
    capacity: 800,
    registeredCount: 654,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    title: "AI & Machine Learning Seminar",
    description:
      "Industry experts share insights on the future of AI and machine learning. Topics include deep learning, natural language processing, and ethical considerations in AI development.",
    date: "2026-05-15",
    time: "15:00",
    location: "Lecture Hall 101, Science Building",
    category: "Seminar",
    capacity: 200,
    registeredCount: 178,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    title: "Photography Club Exhibition",
    description:
      "View stunning photographs captured by our talented photography club members. The exhibition features landscapes, portraits, street photography, and abstract art. Free entry for all students.",
    date: "2026-05-20",
    time: "11:00",
    location: "Art Gallery, Student Center",
    category: "Club Activity",
    capacity: 150,
    registeredCount: 89,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    title: "Freshman Welcome Party",
    description:
      "A fun-filled evening to welcome new students to our college family. Enjoy live music, games, food, and a chance to meet fellow freshmen and senior mentors.",
    date: "2026-08-28",
    time: "18:00",
    location: "Campus Amphitheater",
    category: "Social",
    capacity: 600,
    registeredCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]
