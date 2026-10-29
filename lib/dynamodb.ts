// lib/dynamodb.ts
// Client-side data access — calls Next.js API routes only. No AWS SDK imports.
import type { Event, MoiTransaction } from "@/types";

export async function getActiveEvent(eventId: string): Promise<Event | null> {
  try {
    const res = await fetch(`/api/events/${encodeURIComponent(eventId)}`);
    if (!res.ok) return null;
    const data = (await res.json()) as Omit<Event, "createdAt"> & {
      createdAt: string;
    };
    return { ...data, createdAt: new Date(data.createdAt) };
  } catch {
    return null;
  }
}

export async function writeTransaction(
  tx: MoiTransaction,
  s3ReceiptUrl?: string | null
): Promise<void> {
  const res = await fetch("/api/transactions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...tx, s3ReceiptUrl }),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error ?? "Failed to save transaction");
  }
}

export async function getTransactions(
  eventId: string
): Promise<MoiTransaction[]> {
  try {
    const res = await fetch(
      `/api/transactions?eventId=${encodeURIComponent(eventId)}`
    );
    if (!res.ok) return [];
    const data = (await res.json()) as (Omit<MoiTransaction, "timestamp"> & {
      timestamp: string;
    })[];
    return data
      .map((t) => ({ ...t, timestamp: new Date(t.timestamp) }))
      .sort((a, b) => a.guestName.localeCompare(b.guestName));
  } catch {
    return [];
  }
}

export async function uploadReceiptImage(
  base64Image: string,
  receiptId: string,
  eventId: string
): Promise<string | null> {
  try {
    const res = await fetch("/api/upload-receipt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ base64Image, receiptId, eventId }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { s3Url?: string };
    return data.s3Url ?? null;
  } catch {
    return null;
  }
}

export async function sendSmsReceipt(params: {
  phoneNumber: string;
  guestName: string;
  amount: number;
  receiptId: string;
  s3ReceiptUrl?: string | null;
  groomName: string;
  brideName: string;
}): Promise<void> {
  try {
    await fetch("/api/send-sms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
  } catch {
    // Fire-and-forget — SMS failure never blocks UI
  }
}
