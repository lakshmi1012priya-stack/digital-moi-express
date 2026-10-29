"use client";
import { useState } from "react";
import { useEvent } from "@/hooks/useEvent";
import { useTransactions } from "@/hooks/useTransactions";
import { useDashboard } from "@/hooks/useDashboard";
import { useSearch } from "@/hooks/useSearch";
import { SearchBar } from "@/components/ledger/SearchBar";
import { LedgerTable } from "@/components/ledger/LedgerTable";
import { QuickViewModal } from "@/components/ledger/QuickViewModal";
import type { MoiTransaction } from "@/types";

const EVENT_ID = process.env.NEXT_PUBLIC_ACTIVE_EVENT_ID ?? "wedding-2026-10-28";

export default function BridePage() {
  const { event } = useEvent();
  const { transactions, loading } = useTransactions(EVENT_ID);
  const { bride } = useDashboard(transactions);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewingTx, setViewingTx] = useState<MoiTransaction | null>(null);

  const filteredGuests = useSearch(bride.guests, searchQuery);

  return (
    <main className="min-h-screen bg-rose-50 px-4 py-6">
      <div className="mx-auto max-w-5xl flex flex-col gap-5">
        {/* Page title */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">💍 Bride&apos;s Collection Hub</h1>
          {event && (
            <p className="text-sm text-gray-500 mt-0.5">
              {event.brideName}&apos;s Gift Collection
            </p>
          )}
        </div>

        {/* Rose header card */}
        <div className="rounded-2xl bg-gradient-to-r from-rose-500 to-pink-500 p-6 text-white shadow-lg">
          <p className="text-rose-100 text-sm mb-2">
            {event?.brideName ?? "Bride"}&apos;s Gift Collection Hub
          </p>
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-8">
            <div>
              <p className="text-rose-200 text-xs uppercase tracking-wider font-semibold">
                Total Received
              </p>
              <p className="text-3xl font-black mt-1">
                ₹{bride.total.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="sm:border-l sm:border-rose-400 sm:pl-8">
              <p className="text-rose-200 text-xs uppercase tracking-wider font-semibold">
                Total Guests
              </p>
              <p className="text-3xl font-black mt-1">{bride.guests.length}</p>
            </div>
          </div>
        </div>

        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          totalCount={bride.guests.length}
          filteredCount={filteredGuests.length}
        />

        <LedgerTable
          transactions={filteredGuests}
          onView={setViewingTx}
          loading={loading}
        />

        <p className="text-center text-xs text-gray-400 pb-4">
          Digital Moi Express — Bride&apos;s Collection
        </p>
      </div>

      <QuickViewModal
        transaction={viewingTx}
        isOpen={!!viewingTx}
        onClose={() => setViewingTx(null)}
      />
    </main>
  );
}
