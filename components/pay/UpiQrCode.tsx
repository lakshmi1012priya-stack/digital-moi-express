"use client";
import React, { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { buildUpiQrValue } from "@/lib/receipt";

interface UpiQrCodeProps {
  upiId: string;
  amount: number | null;
  eventTitle: string;
}

export function UpiQrCode({ upiId, amount, eventTitle }: UpiQrCodeProps) {
  const [qrValue, setQrValue] = useState(() => buildUpiQrValue(upiId, amount, eventTitle));

  useEffect(() => {
    const timer = setTimeout(() => {
      setQrValue(buildUpiQrValue(upiId, amount, eventTitle));
    }, 300);
    return () => clearTimeout(timer);
  }, [upiId, amount, eventTitle]);

  return (
    <div className="flex flex-col items-center gap-3 p-5 bg-white rounded-2xl shadow-md border border-violet-100">
      <p className="text-xs font-semibold text-violet-700 uppercase tracking-wider">Scan &amp; Pay</p>
      <div className="p-3 bg-white border-2 border-violet-200 rounded-xl">
        <QRCodeSVG value={qrValue} size={180} level="M" />
      </div>
      <p className="text-xs text-gray-500 font-mono">{upiId}</p>
      <p className="text-xs text-gray-400 text-center">Scan to pay via any UPI app</p>
      {amount && amount > 0 && (
        <p className="text-sm font-bold text-violet-700">
          Amount: ₹{amount.toLocaleString("en-IN")}
        </p>
      )}
    </div>
  );
}
