export function generateReceiptId(): string {
  const digits = Math.floor(100000 + Math.random() * 900000);
  return `MOI-${digits}`;
}

function toTitleCase(str: string): string {
  return str
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function normalizeGuestName(name: string): string {
  return toTitleCase(name);
}

export function buildUpiQrValue(
  upiId: string,
  amount: number | null,
  eventTitle: string
): string {
  const base = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(eventTitle)}&cu=INR&tn=Moi%20Gift`;
  if (amount && amount > 0) {
    return `${base}&am=${amount}`;
  }
  return base;
}
