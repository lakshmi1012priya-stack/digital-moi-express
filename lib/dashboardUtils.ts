import type { MoiTransaction } from "@/types";

export function getBrideTotalAndGuests(transactions: MoiTransaction[]): {
  guests: MoiTransaction[];
  total: number;
} {
  const guests = transactions
    .filter(t => t.recipient === "BRIDE" || t.recipient === "BOTH")
    .sort((a, b) =>
      a.guestName.localeCompare(b.guestName, "en", { sensitivity: "base" })
    );
  const total = guests.reduce((sum, t) => sum + t.amount, 0);
  return { guests, total };
}

export function getGroomTotalAndGuests(transactions: MoiTransaction[]): {
  guests: MoiTransaction[];
  total: number;
} {
  const guests = transactions
    .filter(t => t.recipient === "GROOM" || t.recipient === "BOTH")
    .sort((a, b) =>
      a.guestName.localeCompare(b.guestName, "en", { sensitivity: "base" })
    );
  const total = guests.reduce((sum, t) => sum + t.amount, 0);
  return { guests, total };
}
