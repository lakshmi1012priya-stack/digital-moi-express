import { MoiTransaction } from "@/types";

function escapeCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

function titleCaseRecipient(r: string): string {
  return r.charAt(0).toUpperCase() + r.slice(1).toLowerCase();
}

export function transactionsToCSV(transactions: MoiTransaction[]): string {
  const headers = [
    "Receipt ID",
    "Guest Name",
    "Address",
    "Recipient",
    "Amount (\u20b9)",
    "Payment Method",
    "Status",
    "Date & Time",
  ];
  const rows = transactions.map((t) => [
    t.id,
    t.guestName,
    t.guestAddress,
    titleCaseRecipient(t.recipient),
    t.amount.toString(),
    t.paymentMethod,
    t.paymentStatus,
    new Date(t.timestamp).toLocaleString("en-IN"),
  ]);
  const total = transactions.reduce((s, t) => s + t.amount, 0);
  rows.push(["TOTAL", "", "", "", total.toString(), "", "", ""]);

  return [headers, ...rows]
    .map((row) => row.map(escapeCell).join(","))
    .join("\n");
}

export function downloadCSV(content: string, filename: string): void {
  const blob = new Blob(["\uFEFF" + content], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
