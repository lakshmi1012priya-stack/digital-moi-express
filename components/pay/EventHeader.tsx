import React from "react";
import { Event } from "@/types";
import { MapPin, Calendar } from "lucide-react";

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr + "T00:00:00").toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

export function EventHeader({ event }: { event: Event | null }) {
  if (!event) {
    return (
      <div className="rounded-2xl bg-gradient-to-r from-violet-700 to-violet-500 p-6 text-white animate-pulse">
        <div className="h-7 bg-white/30 rounded w-3/4 mb-3" />
        <div className="h-4 bg-white/20 rounded w-1/2" />
      </div>
    );
  }
  return (
    <div className="rounded-2xl bg-gradient-to-r from-violet-700 to-violet-500 p-6 text-white shadow-lg">
      <h1 className="text-xl sm:text-2xl font-bold leading-snug">
        Moi Collection for {event.groomName} &amp; {event.brideName}
      </h1>
      <div className="mt-3 flex flex-col sm:flex-row gap-2 text-violet-200 text-sm">
        <span className="flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5" aria-hidden />
          {event.venue}
        </span>
        <span className="hidden sm:inline text-violet-400">•</span>
        <span className="flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5" aria-hidden />
          {formatDate(event.eventDate)}
        </span>
      </div>
    </div>
  );
}
