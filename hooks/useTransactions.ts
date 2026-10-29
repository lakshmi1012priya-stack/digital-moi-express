"use client";
import { useState, useEffect } from "react";
import type { MoiTransaction } from "@/types";
import { getTransactions } from "@/lib/dynamodb";

export function useTransactions(eventId: string) {
  const [transactions, setTransactions] = useState<MoiTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!eventId) return;

    let cancelled = false;

    const fetchData = async () => {
      try {
        const txs = await getTransactions(eventId);
        if (!cancelled) {
          const sorted = [...txs].sort((a, b) =>
            a.guestName.localeCompare(b.guestName, "en", { sensitivity: "base" })
          );
          setTransactions(sorted);
        }
      } catch {
        // Silently ignore fetch errors
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 10000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [eventId]);

  return { transactions, loading };
}
