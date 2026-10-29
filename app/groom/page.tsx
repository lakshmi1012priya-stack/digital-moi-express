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

export default function GroomPage() {
  const { event } = useEvent();
  const { transactions, loading } = useTransactions(EVENT_ID);
  const { groom } = useDashboard(transactions);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewingTx, setViewingTx] = useState<MoiTransaction | null>(null);

  const filteredGuests = useSearch(groom.guests, searchQuery);

  return (
    <main className="min-h-screen bg-blue-50 px-4 py-6">
      <div className="mx-auto max-w-5xl flex flex-col gap-5">
        {/* Page title */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">🎊 Groom&apos;s Collection Hub</h1>
          {event && (
            <p className="text-sm text-gray-500 mt-0.5">
              {event.groomName}&apos;s Gift Collection
            </p>
          )}
        </div>

        {/* Blue/indigo header card */}
        <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white shadow-lg">
          <p className="text-blue-100 text-sm mb-2">
            {event?.groomName ?? "Groom"}&apos;s Gift Collection Hub
          </p>
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-8">
            <div>
              <p className="text-blue-200 text-xs uppercase tracking-wider font-semibold">
                Total Received
              </p>
              <p className="text-3xl font-black mt-1">
                ₹{groom.total.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="sm:border-l sm:border-blue-400 sm:pl-8">
              <p className="text-blue-200 text-xs uppercase tracking-wider font-semibold">
                Total Guests
              </p>
              <p className="text-3xl font-black mt-1">{groom.guests.length}</p>
            </div>
          </div>
        </div>

        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          totalCount={groom.guests.length}
          filteredCount={filteredGuests.length}
        />

        <LedgerTable
          transactions={filteredGuests}
          onView={setViewingTx}
          loading={loading}
        />

        <p className="text-center text-xs text-gray-400 pb-4">
          Digital Moi Express — Groom&apos;s Collection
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
