export function LoadingSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div aria-label="Loading jobs" aria-live="polite" className="space-y-4">
      {Array.from({ length: count }, (_, index) => (
        <div
          className="animate-pulse rounded-2xl border border-line bg-white p-5 sm:p-6"
          key={index}
        >
          <div className="flex justify-between gap-5">
            <div className="w-full max-w-sm space-y-3">
              <div className="h-5 w-3/4 rounded bg-[#edf1ee]" />
              <div className="h-4 w-2/5 rounded bg-[#f0f3f1]" />
            </div>
            <div className="h-9 w-9 shrink-0 rounded-full bg-[#f0f3f1]" />
          </div>
          <div className="mt-5 h-3 w-1/3 rounded bg-[#f0f3f1]" />
          <div className="mt-5 space-y-2">
            <div className="h-3 w-full rounded bg-[#f0f3f1]" />
            <div className="h-3 w-5/6 rounded bg-[#f0f3f1]" />
          </div>
          <div className="mt-5 flex gap-2">
            <div className="h-6 w-16 rounded bg-[#f0f3f1]" />
            <div className="h-6 w-20 rounded bg-[#f0f3f1]" />
            <div className="h-6 w-14 rounded bg-[#f0f3f1]" />
          </div>
        </div>
      ))}
    </div>
  );
}
