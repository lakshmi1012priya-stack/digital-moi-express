import { MoiTransaction } from "@/types";

const STORAGE_KEY = "dme_pending_transactions";

export function isLocalStorageAvailable(): boolean {
  try {
    const test = "__dme_test__";
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch {
    return false;
  }
}

export function savePendingTransaction(tx: MoiTransaction): void {
  if (!isLocalStorageAvailable()) return;
  const pending = getPendingTransactions();
  pending.push(tx);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(pending));
}

export function getPendingTransactions(): MoiTransaction[] {
  if (!isLocalStorageAvailable()) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<Record<string, unknown>>;
    return parsed.map((t) => ({
      ...t,
      timestamp: new Date(t.timestamp as string),
    })) as MoiTransaction[];
  } catch {
    return [];
  }
}

export function removePendingTransaction(id: string): void {
  if (!isLocalStorageAvailable()) return;
  const pending = getPendingTransactions().filter((t) => t.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(pending));
}
