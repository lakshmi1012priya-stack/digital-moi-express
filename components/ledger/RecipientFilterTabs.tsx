"use client";

export type RecipientFilter = "ALL" | "BRIDE" | "GROOM";

interface RecipientFilterTabsProps {
  active: RecipientFilter;
  onChange: (filter: RecipientFilter) => void;
  counts: { all: number; bride: number; groom: number };
}

export function RecipientFilterTabs({
  active,
  onChange,
  counts,
}: RecipientFilterTabsProps) {
  const tabs: { id: RecipientFilter; label: string; count: number }[] = [
    { id: "ALL", label: "All Gifts", count: counts.all },
    { id: "BRIDE", label: "💍 Bride Only", count: counts.bride },
    { id: "GROOM", label: "🎊 Groom Only", count: counts.groom },
  ];

  return (
    <div className="flex gap-2 flex-wrap" role="tablist" aria-label="Filter by recipient">
      {tabs.map(tab => (
        <button
          key={tab.id}
          role="tab"
          aria-selected={active === tab.id}
          onClick={() => onChange(tab.id)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition border ${
            active === tab.id
              ? "bg-violet-600 text-white border-violet-600 shadow-sm"
              : "bg-white text-gray-600 border-gray-200 hover:border-violet-300 hover:text-violet-700"
          }`}
        >
          {tab.label}
          <span
            className={`ml-1.5 text-xs font-bold ${
              active === tab.id ? "text-violet-200" : "text-gray-400"
            }`}
          >
            ({tab.count})
          </span>
        </button>
      ))}
    </div>
  );
}
