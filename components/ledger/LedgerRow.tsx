import { MoiTransaction } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { Eye } from "lucide-react";

interface LedgerRowProps {
  transaction: MoiTransaction;
  onView: (tx: MoiTransaction) => void;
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

export function LedgerRow({ transaction: tx, onView }: LedgerRowProps) {
  return (
    <tr className="border-b border-gray-100 hover:bg-violet-50/40 transition">
      <td className="px-4 py-3 font-semibold text-gray-900 text-sm">{tx.guestName}</td>
      <td className="px-4 py-3 text-gray-500 text-sm">{tx.guestAddress}</td>
      <td className="px-4 py-3">
        <Badge variant={recipientVariant(tx.recipient)}>
          {tx.recipient}
        </Badge>
      </td>
      <td className="px-4 py-3 text-sm font-bold text-violet-700">₹{tx.amount.toLocaleString("en-IN")}</td>
      <td className="px-4 py-3 text-gray-400 text-xs whitespace-nowrap">{formatDateTime(tx.timestamp)}</td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-gray-400">{tx.id}</span>
          <button
            onClick={() => onView(tx)}
            className="p-1.5 rounded-lg hover:bg-violet-100 text-violet-600 transition"
            aria-label={`View receipt for ${tx.guestName}`}
          >
            <Eye className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </td>
    </tr>
  );
}
