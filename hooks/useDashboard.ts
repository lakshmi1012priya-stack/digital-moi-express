"use client";
import { useMemo } from "react";
import type { MoiTransaction } from "@/types";
import { getBrideTotalAndGuests, getGroomTotalAndGuests } from "@/lib/dashboardUtils";

export function useDashboard(transactions: MoiTransaction[]) {
  const bride = useMemo(
    () => getBrideTotalAndGuests(transactions),
    [transactions]
  );
  const groom = useMemo(
    () => getGroomTotalAndGuests(transactions),
    [transactions]
  );
  const combined = useMemo(
    () => ({
      total: transactions.reduce((s, t) => s + t.amount, 0),
      count: transactions.length,
    }),
    [transactions]
  );
  return { bride, groom, combined };
}
