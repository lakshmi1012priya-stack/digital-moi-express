"use client";
import { useState, useEffect, useCallback } from "react";
import {
  getPendingTransactions,
  removePendingTransaction,
} from "@/lib/offline";
import { writeTransaction } from "@/lib/firestore";

export function useOfflineSync() {
  const [isOnline, setIsOnline] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);

  const refreshPendingCount = useCallback(() => {
    setPendingCount(getPendingTransactions().length);
  }, []);

  const syncPending = useCallback(async () => {
    const pending = getPendingTransactions();
    if (pending.length === 0) return 0;
    let synced = 0;
    for (const tx of pending) {
      try {
        await writeTransaction(tx);
        removePendingTransaction(tx.id);
        synced++;
      } catch {
        // Leave in storage for next attempt
      }
    }
    refreshPendingCount();
    return synced;
  }, [refreshPendingCount]);

  useEffect(() => {
    // Only runs on client
    setIsOnline(navigator.onLine);
    refreshPendingCount();

    const handleOnline = async () => {
      setIsOnline(true);
      await syncPending();
    };
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [syncPending, refreshPendingCount]);

  return { isOnline, pendingCount, syncPending };
}
