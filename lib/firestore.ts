import {
  doc,
  getDoc,
  setDoc,
  collection,
  query,
  where,
  onSnapshot,
  Timestamp,
  DocumentData,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Event, MoiTransaction } from "@/types";
import { isMockMode, MOCK_EVENT, mockTransactionStore } from "@/lib/mockData";

function docToEvent(id: string, data: DocumentData): Event {
  return {
    id,
    groomName: data.groomName,
    brideName: data.brideName,
    eventDate: data.eventDate,
    venue: data.venue,
    upiId: data.upiId,
    createdAt:
      data.createdAt instanceof Timestamp
        ? data.createdAt.toDate()
        : new Date(data.createdAt),
  };
}

function docToTransaction(id: string, data: DocumentData): MoiTransaction {
  return {
    id,
    eventId: data.eventId,
    guestName: data.guestName,
    guestAddress: data.guestAddress,
    phoneNumber: data.phoneNumber,
    amount: data.amount,
    paymentMethod: data.paymentMethod,
    paymentStatus: data.paymentStatus,
    timestamp:
      data.timestamp instanceof Timestamp
        ? data.timestamp.toDate()
        : new Date(data.timestamp),
    recipient: data.recipient,
  };
}

export async function getActiveEvent(eventId: string): Promise<Event | null> {
  if (isMockMode()) {
    return eventId === MOCK_EVENT.id ? MOCK_EVENT : null;
  }
  const snap = await getDoc(doc(db, "events", eventId));
  if (!snap.exists()) return null;
  return docToEvent(snap.id, snap.data());
}

export async function writeTransaction(tx: MoiTransaction): Promise<void> {
  if (isMockMode()) {
    mockTransactionStore.push(tx);
    mockListeners.forEach((cb) =>
      cb(
        [...mockTransactionStore]
          .filter((t) => t.eventId === tx.eventId)
          .sort((a, b) => a.guestName.localeCompare(b.guestName))
      )
    );
    return;
  }

  // Uniqueness check with retry (up to 3 attempts)
  let receiptId = tx.id;
  for (let attempt = 0; attempt < 3; attempt++) {
    const existing = await getDoc(doc(db, "moi_transactions", receiptId));
    if (!existing.exists()) break;
    if (attempt === 2) {
      receiptId = `${tx.id}-${Date.now()}`;
    } else {
      const digits = Math.floor(100000 + Math.random() * 900000);
      receiptId = `MOI-${digits}`;
    }
  }

  const txData = {
    ...tx,
    id: receiptId,
    timestamp: Timestamp.fromDate(tx.timestamp),
    createdAt: Timestamp.fromDate(new Date()),
  };
  await setDoc(doc(db, "moi_transactions", receiptId), txData);
}

// For mock mode real-time simulation
const mockListeners: Array<(txs: MoiTransaction[]) => void> = [];

export function subscribeToTransactions(
  eventId: string,
  callback: (txs: MoiTransaction[]) => void
): () => void {
  if (isMockMode()) {
    const sorted = [...mockTransactionStore]
      .filter((t) => t.eventId === eventId)
      .sort((a, b) => a.guestName.localeCompare(b.guestName));
    // Fire immediately
    setTimeout(() => callback(sorted), 0);
    mockListeners.push(callback);
    return () => {
      const idx = mockListeners.indexOf(callback);
      if (idx > -1) mockListeners.splice(idx, 1);
    };
  }

  const q = query(
    collection(db, "moi_transactions"),
    where("eventId", "==", eventId),
    orderBy("guestName", "asc")
  );
  return onSnapshot(q, (snap) => {
    const txs = snap.docs.map((d) => docToTransaction(d.id, d.data()));
    callback(txs);
  });
}
