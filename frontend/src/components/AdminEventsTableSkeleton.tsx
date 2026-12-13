export function AdminEventsTableSkeleton() {
  return (
    <div aria-hidden="true" className="divide-y divide-white/10">
      {[0, 1, 2, 3].map((row) => (
        <div
          key={row}
          data-skeleton-row=""
          className="grid animate-pulse grid-cols-12 items-center gap-4 px-5 py-4"
        >
          <div className="col-span-1 h-4 rounded bg-white/10" />
          <div className="col-span-2 h-4 rounded bg-white/10" />
          <div className="col-span-2 h-4 rounded bg-white/10" />
          <div className="col-span-1 h-5 rounded-full bg-white/10" />
          <div className="col-span-2 h-4 rounded bg-white/10" />
          <div className="col-span-1 h-4 rounded bg-white/10" />
          <div className="col-span-1 h-4 rounded bg-white/10" />
          <div className="col-span-2 flex justify-end gap-2">
            <div className="h-7 w-16 rounded-full bg-white/10" />
            <div className="h-7 w-12 rounded-full bg-white/10" />
            <div className="h-7 w-14 rounded-full bg-white/10" />
          </div>
        </div>
      ))}
    </div>
  );
}
