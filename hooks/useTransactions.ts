"use client";
import { useState, useEffect } from "react";
import { MoiTransaction } from "@/types";
import { subscribeToTransactions } from "@/lib/firestore";

export function useTransactions(eventId: string) {
  const [transactions, setTransactions] = useState<MoiTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!eventId) return;
    const unsub = subscribeToTransactions(eventId, (txs) => {
      const sorted = [...txs].sort((a, b) =>
        a.guestName.localeCompare(b.guestName, "en", { sensitivity: "base" })
      );
      setTransactions(sorted);
      setLoading(false);
    });
    return () => unsub();
  }, [eventId]);

  return { transactions, loading };
}
