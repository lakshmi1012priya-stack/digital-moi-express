"use client";
import React, { useRef } from "react";
import { toPng } from "html-to-image";
import { Download, Share2, CheckCircle } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastContext";
import { MoiTransaction, Event } from "@/types";
import { uploadReceiptImage, sendSmsReceipt } from "@/lib/dynamodb";

interface ReceiptModalProps {
  transaction: MoiTransaction;
  event: Event;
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

export function ReceiptModal({ transaction, event, isOpen, onClose }: ReceiptModalProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const { showToast } = useToast();

  const handleDownload = async () => {
    if (!cardRef.current) return;
    try {
      const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 });
      // Download to device (always works, regardless of AWS)
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `Receipt-${transaction.id}.png`;
      a.click();
      // Fire-and-forget: upload to S3 and send SMS (non-blocking)
      void (async () => {
        try {
          const s3Url = await uploadReceiptImage(
            dataUrl,
            transaction.id,
            transaction.eventId
          );
          if (transaction.phoneNumber) {
            await sendSmsReceipt({
              phoneNumber: transaction.phoneNumber,
              guestName: transaction.guestName,
              amount: transaction.amount,
              receiptId: transaction.id,
              s3ReceiptUrl: s3Url,
              groomName: event.groomName,
              brideName: event.brideName,
            });
          }
        } catch {
          // Silent — never disrupt the download flow
        }
      })();
    } catch {
      showToast("Download failed. Please try again.", "error");
    }
  };

  const handleWhatsApp = () => {
    const msg = `Receipt from Digital Moi Express: Paid ₹${transaction.amount} to ${recipientLabel(
      transaction.recipient
    )}. Receipt ID: ${transaction.id}. Event: ${event.groomName} & ${event.brideName} Wedding.`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="p-4 sm:p-6">
        {/* Receipt card — captured as PNG */}
        <div ref={cardRef} className="bg-white rounded-xl border-2 border-violet-200 overflow-hidden">
          {/* Header band */}
          <div className="bg-gradient-to-r from-violet-700 to-violet-500 px-5 py-4 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="" className="h-8 w-8 rounded" aria-hidden />
            <div>
              <p className="text-white font-bold text-base leading-tight">Digital Moi Express</p>
              <p className="text-violet-200 text-xs">Official Receipt</p>
            </div>
            <div className="ml-auto text-right">
              <p className="text-white text-xs font-mono">{transaction.id}</p>
              <p className="text-violet-200 text-xs">{formatDateTime(transaction.timestamp)}</p>
            </div>
          </div>
          {/* Body */}
          <div className="px-5 py-5">
            {/* Amount — oversized */}
            <div className="text-center py-4">
              <p className="text-5xl font-black text-violet-700">
                ₹{transaction.amount.toLocaleString("en-IN")}
              </p>
              <div className="mt-2 flex justify-center">
                <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full">
                  <CheckCircle className="h-3.5 w-3.5" aria-hidden />
                  VERIFIED &amp; RECORDED
                </span>
              </div>
            </div>
            {/* Details grid */}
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
                <p className="font-semibold text-gray-900">{transaction.paymentMethod}</p>
              </div>
            </div>
            {/* Event footer */}
            <div className="mt-5 pt-4 border-t border-gray-100 text-center">
              <p className="text-xs text-gray-400">
                {event.groomName} &amp; {event.brideName} Wedding · {event.venue}
              </p>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-3 mt-4">
          <Button variant="primary" className="flex-1" onClick={handleDownload}>
            <Download className="h-4 w-4" aria-hidden /> Download Guest Copy
          </Button>
          <Button variant="secondary" className="flex-1" onClick={handleWhatsApp}>
            <Share2 className="h-4 w-4" aria-hidden /> Share via WhatsApp
          </Button>
        </div>
      </div>
    </Modal>
  );
}
