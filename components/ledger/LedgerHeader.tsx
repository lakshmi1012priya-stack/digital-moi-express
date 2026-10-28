interface LedgerHeaderProps {
  totalAmount: number;
  totalGuests: number;
  eventTitle?: string;
}

export function LedgerHeader({ totalAmount, totalGuests, eventTitle }: LedgerHeaderProps) {
  return (
    <div className="rounded-2xl bg-gradient-to-r from-violet-700 to-violet-500 p-6 text-white shadow-lg">
      {eventTitle && <p className="text-violet-200 text-sm mb-2">{eventTitle}</p>}
      <div className="flex flex-col sm:flex-row gap-4 sm:gap-8">
        <div>
          <p className="text-violet-200 text-xs uppercase tracking-wider font-semibold">Total Moi Collected</p>
          <p className="text-3xl font-black mt-1">₹{totalAmount.toLocaleString("en-IN")}</p>
        </div>
        <div className="sm:border-l sm:border-violet-400 sm:pl-8">
          <p className="text-violet-200 text-xs uppercase tracking-wider font-semibold">Total Guests Attended</p>
          <p className="text-3xl font-black mt-1">{totalGuests}</p>
        </div>
      </div>
    </div>
  );
}
