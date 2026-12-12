export function EventCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="glass ticket-notch flex animate-pulse flex-col rounded-2xl p-4 sm:p-5"
    >
      <div className="h-36 w-full rounded-xl bg-white/10" />
      <div className="mt-4 flex items-center justify-between gap-2">
        <div className="h-5 w-20 rounded-full bg-white/10" />
        <div className="h-5 w-28 rounded-full bg-white/10" />
      </div>
      <div className="mt-3 h-3 w-16 rounded bg-white/10" />
      <div className="mt-2 h-6 w-3/4 rounded bg-white/10" />
      <div className="mt-2 h-4 w-2/3 rounded bg-white/10" />
      <div className="mt-1.5 h-4 w-1/2 rounded bg-white/10" />
      <div className="my-3.5 border-t border-dashed border-white/15" />
      <div className="flex items-center justify-between">
        <div className="h-4 w-20 rounded bg-white/10" />
        <div className="h-5 w-16 rounded bg-white/10" />
      </div>
      <div className="mt-4 h-10 w-full rounded-full bg-white/10" />
    </div>
  );
}
