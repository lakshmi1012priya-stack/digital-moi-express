import type { Event, MoiTransaction } from "@/types";

export const MOCK_EVENT: Event = {
  id: "wedding-2026-10-28",
  groomName: "Suresh",
  brideName: "Priya",
  eventDate: "2026-10-28",
  venue: "Raja Mahal, Chennai",
  upiId: "sureshpriya@upi",
  createdAt: new Date("2026-10-01T00:00:00Z"),
};

export const MOCK_TRANSACTIONS: MoiTransaction[] = [
  {
    id: "MOI-100001",
    eventId: "wedding-2026-10-28",
    guestName: "Anita Sharma",
    guestAddress: "Mylapore, Chennai",
    phoneNumber: "9876543210",
    amount: 1001,
    paymentMethod: "UPI",
    paymentStatus: "SUCCESS",
    timestamp: new Date("2026-10-28T09:00:00Z"),
    recipient: "BOTH",
  },
  {
    id: "MOI-100002",
    eventId: "wedding-2026-10-28",
    guestName: "Ganesh Kumar",
    guestAddress: "T. Nagar, Chennai",
    phoneNumber: "9876543211",
    amount: 2001,
    paymentMethod: "CASH",
    paymentStatus: "SUCCESS",
    timestamp: new Date("2026-10-28T09:30:00Z"),
    recipient: "GROOM",
  },
  {
    id: "MOI-100003",
    eventId: "wedding-2026-10-28",
    guestName: "Kavitha Rajan",
    guestAddress: "Velachery, Chennai",
    amount: 501,
    paymentMethod: "UPI",
    paymentStatus: "SUCCESS",
    timestamp: new Date("2026-10-28T10:00:00Z"),
    recipient: "BRIDE",
  },
  {
    id: "MOI-100004",
    eventId: "wedding-2026-10-28",
    guestName: "Raman Pillai",
    guestAddress: "Adyar, Chennai",
    phoneNumber: "9876543213",
    amount: 5001,
    paymentMethod: "CARD",
    paymentStatus: "SUCCESS",
    timestamp: new Date("2026-10-28T10:30:00Z"),
    recipient: "BOTH",
  },
  {
    id: "MOI-100005",
    eventId: "wedding-2026-10-28",
    guestName: "Suresh Babu",
    guestAddress: "Anna Nagar, Chennai",
    amount: 1501,
    paymentMethod: "UPI",
    paymentStatus: "SUCCESS",
    timestamp: new Date("2026-10-28T11:00:00Z"),
    recipient: "GROOM",
  },
  {
    id: "MOI-100006",
    eventId: "wedding-2026-10-28",
    guestName: "Deepa Krishnan",
    guestAddress: "Tambaram, Chennai",
    phoneNumber: "9876543215",
    amount: 3001,
    paymentMethod: "UPI",
    paymentStatus: "SUCCESS",
    timestamp: new Date("2026-10-28T11:30:00Z"),
    recipient: "BRIDE",
  },
  {
    id: "MOI-100007",
    eventId: "wedding-2026-10-28",
    guestName: "Muthu Selvam",
    guestAddress: "Guindy, Chennai",
    amount: 2501,
    paymentMethod: "CASH",
    paymentStatus: "SUCCESS",
    timestamp: new Date("2026-10-28T12:00:00Z"),
    recipient: "GROOM",
  },
  {
    id: "MOI-100008",
    eventId: "wedding-2026-10-28",
    guestName: "Saranya Mohan",
    guestAddress: "Porur, Chennai",
    phoneNumber: "9876543217",
    amount: 1501,
    paymentMethod: "UPI",
    paymentStatus: "SUCCESS",
    timestamp: new Date("2026-10-28T12:30:00Z"),
    recipient: "BOTH",
  },
];

// In-memory store for demo mode writes
export const mockTransactionStore: MoiTransaction[] = [];

export function isMockMode(): boolean {
  // Server-side check
  if (typeof window === "undefined") {
    return (
      !process.env.AWS_ACCESS_KEY_ID ||
      process.env.AWS_ACCESS_KEY_ID === "your-access-key-id"
    );
  }
  // Client-side: always use API routes (mock handled server-side)
  return false;
}
