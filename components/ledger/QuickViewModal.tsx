import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { CheckCircle } from "lucide-react";
import { MoiTransaction } from "@/types";

interface QuickViewModalProps {
  transaction: MoiTransaction | null;
  isOpen: boolean;
  onClose: () => void;
}

function formatDateTime(d: Date): string {
  return new Date(d).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function recipientLabel(r: string): string {
  if (r === "GROOM") return "Groom";
  if (r === "BRIDE") return "Bride";
  return "Groom & Bride";
}

export function QuickViewModal({ transaction, isOpen, onClose }: QuickViewModalProps) {
  if (!transaction) return null;
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="p-4 sm:p-6">
        <div className="bg-white rounded-xl border-2 border-violet-200 overflow-hidden">
          <div className="bg-gradient-to-r from-violet-700 to-violet-500 px-5 py-4 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="" className="h-8 w-8 rounded" aria-hidden />
            <div>
              <p className="text-white font-bold text-base">Digital Moi Express</p>
              <p className="text-violet-200 text-xs">Transaction Record</p>
            </div>
            <div className="ml-auto text-right">
              <p className="text-white text-xs font-mono">{transaction.id}</p>
              <p className="text-violet-200 text-xs">{formatDateTime(transaction.timestamp)}</p>
            </div>
          </div>
          <div className="px-5 py-5">
            <div className="text-center py-4">
              <p className="text-5xl font-black text-violet-700">₹{transaction.amount.toLocaleString("en-IN")}</p>
              <div className="mt-2 flex justify-center">
                <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full">
                  <CheckCircle className="h-3.5 w-3.5" aria-hidden />
                  VERIFIED &amp; RECORDED
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-3 mt-4 text-sm">
              <div>
                <p className="text-gray-400 text-xs uppercase tracking-wide">Payer</p>
                <p className="font-semibold text-gray-900">{transaction.guestName}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs uppercase tracking-wide">Location</p>
                <p className="font-semibold text-gray-900">{transaction.guestAddress}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs uppercase tracking-wide">Recipient</p>
                <p className="font-semibold text-gray-900">{recipientLabel(transaction.recipient)}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs uppercase tracking-wide">Payment Mode</p>
                <Badge variant={transaction.paymentStatus === "SUCCESS" ? "success" : "warning"}>
                  {transaction.paymentMethod}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
