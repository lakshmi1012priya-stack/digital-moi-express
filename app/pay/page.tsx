"use client";
import React, { useState } from "react";
import { useEvent } from "@/hooks/useEvent";
import { useOfflineSync } from "@/hooks/useOfflineSync";
import { EventHeader } from "@/components/pay/EventHeader";
import { UpiQrCode } from "@/components/pay/UpiQrCode";
import { PaymentForm } from "@/components/pay/PaymentForm";
import { ReceiptModal } from "@/components/pay/ReceiptModal";
import { OfflineBanner } from "@/components/ui/OfflineBanner";
import { MoiTransaction } from "@/types";

const EVENT_ID = process.env.NEXT_PUBLIC_ACTIVE_EVENT_ID ?? "wedding-2026-10-28";

export default function PayPage() {
  const { event } = useEvent();
  const { isOnline, pendingCount } = useOfflineSync();
  const [currentTx, setCurrentTx] = useState<MoiTransaction | null>(null);
  const [liveAmount, setLiveAmount] = useState<number | null>(null);

  return (
    <>
      {!isOnline && <OfflineBanner pendingCount={pendingCount} />}
      <main className="min-h-screen bg-violet-50 px-4 py-6">
        <div className="mx-auto max-w-xl flex flex-col gap-5">
          <EventHeader event={event} />
          {event && (
            <UpiQrCode
              upiId={event.upiId}
              amount={liveAmount}
              eventTitle={`${event.groomName} & ${event.brideName} Wedding`}
            />
          )}
          <PaymentForm
            eventId={EVENT_ID}
            onSuccess={setCurrentTx}
            onAmountChange={setLiveAmount}
          />
          <p className="text-center text-xs text-gray-400 pb-4">
            Digital Moi Express — Powered by love &amp; technology
          </p>
        </div>
      </main>
      {currentTx && event && (
        <ReceiptModal
          transaction={currentTx}
          event={event}
          isOpen={true}
          onClose={() => setCurrentTx(null)}
        />
      )}
    </>
  );
}
