import React from "react";
import { WifiOff } from "lucide-react";

interface OfflineBannerProps {
  pendingCount?: number;
}

export function OfflineBanner({ pendingCount = 0 }: OfflineBannerProps) {
  return (
    <div
      className="w-full bg-amber-500 text-white px-4 py-2.5 flex items-center gap-2 text-sm font-medium"
      role="alert"
    >
      <WifiOff className="h-4 w-4 shrink-0" aria-hidden />
      <span>
        You are offline — payments are saved locally and will sync automatically when reconnected.
      </span>
      {pendingCount > 0 && (
        <span className="ml-auto shrink-0 font-bold">{pendingCount} pending</span>
      )}
    </div>
  );
}
