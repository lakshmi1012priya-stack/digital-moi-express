import { MoiTransaction } from "@/types";
import { LedgerRow } from "./LedgerRow";
import { Badge } from "@/components/ui/Badge";
import { Eye, Users } from "lucide-react";

interface LedgerTableProps {
  transactions: MoiTransaction[];
  onView: (tx: MoiTransaction) => void;
  loading?: boolean;
}

function formatDateTime(d: Date): string {
  return new Date(d).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const recipientVariant = (r: string): "info" | "warning" | "success" =>
  r === "GROOM" ? "info" : r === "BRIDE" ? "warning" : "success";

export function LedgerTable({ transactions, onView, loading }: LedgerTableProps) {
  if (loading) {
    return (
      <div className="flex flex-col gap-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-gray-400">
        <Users className="h-12 w-12 mb-3 text-gray-200" aria-hidden />
        <p className="text-base font-medium">No transactions recorded yet.</p>
        <p className="text-sm mt-1">Payments will appear here as guests check in.</p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
        <table className="w-full text-left" aria-label="Transaction ledger">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {["Guest Name", "Address / Village", "Recipient", "Amount (₹)", "Date & Time", "Receipt ID"].map(h => (
                <th key={h} className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {transactions.map(tx => (
              <LedgerRow key={tx.id} transaction={tx} onView={onView} />
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile card list */}
      <div className="md:hidden flex flex-col gap-3">
        {transactions.map(tx => (
          <div key={tx.id} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-bold text-gray-900 text-sm">{tx.guestName}</p>
                <p className="text-xs text-gray-500 mt-0.5">{tx.guestAddress}</p>
              </div>
              <p className="text-xl font-black text-violet-700">₹{tx.amount.toLocaleString("en-IN")}</p>
            </div>
            <div className="flex items-center gap-2 mt-3">
              <Badge variant={recipientVariant(tx.recipient)}>{tx.recipient}</Badge>
              <span className="text-xs text-gray-400 ml-auto">{formatDateTime(tx.timestamp)}</span>
              <button
                onClick={() => onView(tx)}
                className="p-1.5 rounded-lg hover:bg-violet-100 text-violet-600"
                aria-label={`View receipt for ${tx.guestName}`}
              >
                <Eye className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <p className="text-xs font-mono text-gray-300 mt-2">{tx.id}</p>
          </div>
        ))}
      </div>
    </>
  );
}
