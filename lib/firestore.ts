// firestore.ts — stub file retained for backward-compatibility only.
// The project now uses the AWS DynamoDB data layer (lib/dynamodb.ts).
// This file is no longer imported by any active module.

import type { Event, MoiTransaction } from "@/types";

export async function getActiveEvent(_eventId: string): Promise<Event | null> {
  return null;
}

export async function writeTransaction(_tx: MoiTransaction): Promise<void> {
  // no-op stub
}

export function subscribeToTransactions(
  _eventId: string,
  _callback: (txs: MoiTransaction[]) => void
): () => void {
  return () => {};
}
