"use client";
import { useState, useMemo } from "react";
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
  const { bride, groom, combined } = useDashboard(transactions);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewingTx, setViewingTx] = useState<MoiTransaction | null>(null);

  const filteredGuests = useSearch(bride.guests, searchQuery);

  // Breakdown: bride-only gifts vs shared (BOTH) gifts
  const brideOnlyTotal = useMemo(
    () => transactions
      .filter(t => t.recipient === "BRIDE")
      .reduce((s, t) => s + t.amount, 0),
    [transactions]
  );
  const bothTotal = useMemo(
    () => transactions
      .filter(t => t.recipient === "BOTH")
      .reduce((s, t) => s + t.amount, 0),
    [transactions]
  );
  const brideOnlyCount = useMemo(
    () => transactions.filter(t => t.recipient === "BRIDE").length,
    [transactions]
  );
  const bothCount = useMemo(
    () => transactions.filter(t => t.recipient === "BOTH").length,
    [transactions]
  );

  return (
    <main className="min-h-screen bg-rose-50 px-4 py-6">
      <div className="mx-auto max-w-5xl flex flex-col gap-5">

        {/* Page title */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            💍 {event?.brideName ?? "Bride"}&apos;s Collection Hub
          </h1>
          {event && (
            <p className="text-sm text-gray-500 mt-0.5">
              {event.groomName} &amp; {event.brideName} Wedding · {event.venue}
            </p>
          )}
        </div>

        {/* Main stat card */}
        <div className="rounded-2xl bg-gradient-to-r from-rose-500 to-pink-500 p-6 text-white shadow-lg">
          <p className="text-rose-100 text-sm font-medium mb-4">
            Total Gift Amount Received by {event?.brideName ?? "Bride"}
          </p>
          <p className="text-5xl font-black tracking-tight">
            ₹{bride.total.toLocaleString("en-IN")}
          </p>
          <p className="text-rose-200 text-sm mt-2">
            from {bride.guests.length} guest{bride.guests.length !== 1 ? "s" : ""}
          </p>

          {/* Breakdown row */}
          <div className="mt-5 pt-5 border-t border-rose-400 grid grid-cols-2 gap-4">
            <div>
              <p className="text-rose-200 text-xs uppercase tracking-wider font-semibold">
                💍 Bride-Only Gifts
              </p>
              <p className="text-2xl font-black mt-1">
                ₹{brideOnlyTotal.toLocaleString("en-IN")}
              </p>
              <p className="text-rose-200 text-xs mt-0.5">{brideOnlyCount} guests</p>
            </div>
            <div>
              <p className="text-rose-200 text-xs uppercase tracking-wider font-semibold">
                💝 Shared (Both) Gifts
              </p>
              <p className="text-2xl font-black mt-1">
                ₹{bothTotal.toLocaleString("en-IN")}
              </p>
              <p className="text-rose-200 text-xs mt-0.5">{bothCount} guests</p>
            </div>
          </div>
        </div>

        {/* 3-way comparison bar */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
            Event Gift Summary — All Recipients
          </p>
          <div className="grid grid-cols-3 divide-x divide-gray-100 text-center">
            <div className="px-3 py-2">
              <p className="text-xs text-rose-500 font-semibold uppercase tracking-wide">💍 Bride</p>
              <p className="text-xl font-black text-rose-600 mt-1">
                ₹{bride.total.toLocaleString("en-IN")}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">{bride.guests.length} guests</p>
            </div>
            <div className="px-3 py-2">
              <p className="text-xs text-violet-500 font-semibold uppercase tracking-wide">💝 Both</p>
              <p className="text-xl font-black text-violet-600 mt-1">
                ₹{bothTotal.toLocaleString("en-IN")}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">{bothCount} guests</p>
            </div>
            <div className="px-3 py-2">
              <p className="text-xs text-blue-500 font-semibold uppercase tracking-wide">🎊 Groom</p>
              <p className="text-xl font-black text-blue-600 mt-1">
                ₹{groom.total.toLocaleString("en-IN")}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">{groom.guests.length} guests</p>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-gray-100 flex justify-between items-center">
            <p className="text-xs text-gray-400">Combined event total</p>
            <p className="text-sm font-black text-gray-800">
              ₹{combined.total.toLocaleString("en-IN")} · {combined.count} guests
            </p>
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
