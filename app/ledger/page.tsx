"use client";
import { useState } from "react";
import { useEvent } from "@/hooks/useEvent";
import { useTransactions } from "@/hooks/useTransactions";
import { useSearch } from "@/hooks/useSearch";
import { transactionsToCSV, downloadCSV } from "@/lib/csv";
import { LedgerHeader } from "@/components/ledger/LedgerHeader";
import { SearchBar } from "@/components/ledger/SearchBar";
import { LedgerTable } from "@/components/ledger/LedgerTable";
import { QuickViewModal } from "@/components/ledger/QuickViewModal";
import { Button } from "@/components/ui/Button";
import { MoiTransaction } from "@/types";
import { Download } from "lucide-react";

const EVENT_ID = process.env.NEXT_PUBLIC_ACTIVE_EVENT_ID ?? "wedding-2026-10-28";

export default function LedgerPage() {
  const { event } = useEvent();
  const { transactions, loading } = useTransactions(EVENT_ID);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewingTx, setViewingTx] = useState<MoiTransaction | null>(null);

  const filteredTransactions = useSearch(transactions, searchQuery);

  const totalAmount = transactions.reduce((s, t) => s + t.amount, 0);

  const handleExport = () => {
    const csv = transactionsToCSV(transactions);
    const filename = `Ledger-${event?.eventDate ?? new Date().toISOString().slice(0, 10)}.csv`;
    downloadCSV(csv, filename);
  };

  return (
    <main className="min-h-screen bg-violet-50 px-4 py-6">
      <div className="mx-auto max-w-5xl flex flex-col gap-5">
        {/* Page title */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Master Ledger</h1>
            {event && (
              <p className="text-sm text-gray-500 mt-0.5">
                {event.groomName} &amp; {event.brideName} Wedding
              </p>
            )}
          </div>
          <Button variant="secondary" onClick={handleExport}>
            <Download className="h-4 w-4" aria-hidden /> Export Master Ledger (CSV)
          </Button>
        </div>

        <LedgerHeader
          totalAmount={totalAmount}
          totalGuests={transactions.length}
          eventTitle={
            event
              ? `${event.groomName} & ${event.brideName} Wedding — ${event.venue}`
              : undefined
          }
        />

        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          totalCount={transactions.length}
          filteredCount={filteredTransactions.length}
        />

        <LedgerTable
          transactions={filteredTransactions}
          onView={setViewingTx}
          loading={loading}
        />

        <p className="text-center text-xs text-gray-400 pb-4">Digital Moi Express — Host Dashboard</p>
      </div>

      <QuickViewModal
        transaction={viewingTx}
        isOpen={!!viewingTx}
        onClose={() => setViewingTx(null)}
      />
    </main>
  );
}
