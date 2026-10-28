"use client";
import { Search, X } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (v: string) => void;
  totalCount: number;
  filteredCount: number;
}

export function SearchBar({ value, onChange, totalCount, filteredCount }: SearchBarProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" aria-hidden />
        <input
          type="search"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder="Search by Guest Name or Village/Address..."
          className="w-full rounded-xl border border-gray-200 bg-white pl-10 pr-10 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 shadow-sm"
          aria-label="Search transactions"
        />
        {value && (
          <button
            onClick={() => onChange("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-gray-100"
            aria-label="Clear search"
          >
            <X className="h-4 w-4 text-gray-400" />
          </button>
        )}
      </div>
      <p className="text-xs text-gray-500 pl-1">
        Showing <span className="font-semibold text-gray-700">{filteredCount}</span> of{" "}
        <span className="font-semibold text-gray-700">{totalCount}</span> entries
      </p>
    </div>
  );
}
