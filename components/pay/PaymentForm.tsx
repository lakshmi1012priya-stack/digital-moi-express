"use client";
import React, { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastContext";
import { validatePaymentForm } from "@/lib/validations";
import { generateReceiptId, normalizeGuestName } from "@/lib/receipt";
import { writeTransaction } from "@/lib/dynamodb";
import { savePendingTransaction, isLocalStorageAvailable } from "@/lib/offline";
import { PaymentFormData, FormErrors, MoiTransaction, Recipient, PaymentMethod } from "@/types";

const DEFAULT_FORM: PaymentFormData = {
  guestName: "",
  guestAddress: "",
  phoneNumber: "",
  amount: "",
  recipient: "BOTH",
  paymentMethod: "UPI",
};

interface PaymentFormProps {
  eventId: string;
  onSuccess: (tx: MoiTransaction) => void;
  onAmountChange: (amount: number | null) => void;
}

export function PaymentForm({ eventId, onSuccess, onAmountChange }: PaymentFormProps) {
  const [form, setForm] = useState<PaymentFormData>(DEFAULT_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const update = (field: keyof PaymentFormData, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
    if (field === "amount") {
      const n = parseFloat(value);
      onAmountChange(isNaN(n) || n <= 0 ? null : n);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validatePaymentForm(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    setLoading(true);
    const tx: MoiTransaction = {
      id: generateReceiptId(),
      eventId,
      guestName: normalizeGuestName(form.guestName),
      guestAddress: form.guestAddress.trim(),
      phoneNumber: form.phoneNumber.trim() || undefined,
      amount: parseFloat(form.amount),
      paymentMethod: form.paymentMethod as PaymentMethod,
      paymentStatus: "SUCCESS",
      timestamp: new Date(),
      recipient: form.recipient as Recipient,
    };
    try {
      await writeTransaction(tx);
      setForm(DEFAULT_FORM);
      onAmountChange(null);
      setErrors({});
      onSuccess(tx);
    } catch {
      if (isLocalStorageAvailable()) {
        savePendingTransaction(tx);
        showToast(
          "You are offline — payment saved locally and will sync when reconnected.",
          "warning"
        );
        setForm(DEFAULT_FORM);
        onAmountChange(null);
        onSuccess({ ...tx, paymentStatus: "PENDING" });
      } else {
        showToast("Payment failed. Please try again.", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  const recipients: { value: Recipient; label: string }[] = [
    { value: "BOTH", label: "💝 Both" },
    { value: "GROOM", label: "🎊 Groom" },
    { value: "BRIDE", label: "💍 Bride" },
  ];

  const paymentMethods: { value: PaymentMethod; label: string }[] = [
    { value: "UPI", label: "UPI Transfer" },
    { value: "CASH", label: "Cash to Counter" },
    { value: "CARD", label: "Card" },
  ];

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white rounded-2xl shadow-md border border-gray-100 p-5 sm:p-6 flex flex-col gap-5"
    >
      <h2 className="text-lg font-bold text-gray-900">Enter Payment Details</h2>

      <Input
        id="guestName"
        label="Guest Full Name"
        required
        placeholder="e.g. Suresh Kumar"
        value={form.guestName}
        onChange={e => update("guestName", e.target.value)}
        error={errors.guestName}
      />
      <Input
        id="guestAddress"
        label="Address / Village / City"
        required
        placeholder="e.g. Mylapore, Chennai"
        value={form.guestAddress}
        onChange={e => update("guestAddress", e.target.value)}
        error={errors.guestAddress}
      />
      <Input
        id="phoneNumber"
        label="Phone Number"
        placeholder="10-digit mobile (optional)"
        type="tel"
        inputMode="numeric"
        maxLength={10}
        value={form.phoneNumber}
        onChange={e => update("phoneNumber", e.target.value)}
        error={errors.phoneNumber}
      />
      <Input
        id="amount"
        label="Moi Amount (₹)"
        required
        placeholder="e.g. 1001"
        type="number"
        min="1"
        step="1"
        value={form.amount}
        onChange={e => update("amount", e.target.value)}
        error={errors.amount}
      />

      <fieldset>
        <legend className="text-sm font-medium text-gray-700 mb-1">
          Gift Allocated To <span className="text-red-500">*</span>
        </legend>
        <p className="text-xs text-gray-400 mb-2">Choose who this gift is for</p>
        <div className="flex gap-3 flex-wrap">
          {recipients.map(r => (
            <label
              key={r.value}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl border-2 cursor-pointer text-base font-semibold transition ${
                form.recipient === r.value
                  ? "bg-violet-600 border-violet-600 text-white"
                  : "bg-white border-violet-200 text-gray-700 hover:border-violet-400"
              }`}
            >
              <input
                type="radio"
                name="recipient"
                value={r.value}
                checked={form.recipient === r.value}
                onChange={e => update("recipient", e.target.value)}
                className="sr-only"
              />
              {r.label}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-medium text-gray-700 mb-2">
          Payment Mode <span className="text-red-500">*</span>
        </legend>
        <div className="flex gap-3 flex-wrap">
          {paymentMethods.map(m => (
            <label
              key={m.value}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border cursor-pointer text-sm font-medium transition ${
                form.paymentMethod === m.value
                  ? "border-violet-600 bg-violet-50 text-violet-800"
                  : "border-gray-200 text-gray-600 hover:border-violet-300"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value={m.value}
                checked={form.paymentMethod === m.value}
                onChange={e => update("paymentMethod", e.target.value)}
                className="sr-only"
              />
              {m.label}
            </label>
          ))}
        </div>
      </fieldset>

      <Button type="submit" loading={loading} className="w-full py-3 text-base mt-2">
        Confirm &amp; Record Payment
      </Button>
    </form>
  );
}
