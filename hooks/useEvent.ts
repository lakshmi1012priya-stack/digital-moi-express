"use client";
import { useState, useEffect } from "react";
import type { Event } from "@/types";
import { getActiveEvent } from "@/lib/dynamodb";

const EVENT_ID =
  process.env.NEXT_PUBLIC_ACTIVE_EVENT_ID ?? "wedding-2026-10-28";

export function useEvent() {
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getActiveEvent(EVENT_ID)
      .then((ev) => {
        setEvent(ev);
        setLoading(false);
      })
      .catch((err: unknown) => {
        setError(
          err instanceof Error ? err.message : "Failed to load event"
        );
        setLoading(false);
      });
  }, []);

  return { event, loading, error };
}
