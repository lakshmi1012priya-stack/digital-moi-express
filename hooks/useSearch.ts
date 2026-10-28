"use client";
import { useMemo } from "react";
import Fuse from "fuse.js";
import { MoiTransaction } from "@/types";

const fuseOptions = {
  keys: [
    { name: "guestName", weight: 0.7 },
    { name: "guestAddress", weight: 0.3 },
  ],
  threshold: 0.35,
  ignoreLocation: true,
  includeScore: false,
  minMatchCharLength: 2,
};

export function useSearch(
  transactions: MoiTransaction[],
  query: string
): MoiTransaction[] {
  return useMemo(() => {
    if (!query.trim() || query.trim().length < 1) {
      return transactions;
    }
    const fuse = new Fuse(transactions, fuseOptions);
    const results = fuse.search(query).map((r) => r.item);
    return results.sort((a, b) =>
      a.guestName.localeCompare(b.guestName, "en", { sensitivity: "base" })
    );
  }, [transactions, query]);
}
