export function BookingCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="glass ticket-notch flex animate-pulse flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
    >
      <div className="flex items-center gap-4">
        <div className="h-16 w-16 shrink-0 rounded-xl bg-white/10" />
        <div className="space-y-2">
          <div className="h-4 w-48 rounded bg-white/10" />
          <div className="h-5 w-44 rounded bg-white/10" />
          <div className="h-4 w-56 rounded bg-white/10" />
        </div>
      </div>
      <div className="flex items-center justify-between gap-6 sm:justify-end">
        <div className="h-8 w-16 rounded bg-white/10" />
        <div className="h-8 w-16 rounded bg-white/10" />
        <div className="h-9 w-24 rounded-full bg-white/10" />
      </div>
    </div>
  );
}
