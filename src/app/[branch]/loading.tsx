/* While a menu loads: its shape, calm and still. */
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="page pt-[calc(var(--safe-top)+1.75rem)] sm:pt-12 lg:pt-16">
      <div className="flex items-center gap-4 sm:gap-6">
        <div className="size-[60px] rounded-[calc(22%*var(--roundness,1))] bg-paper-2 sm:size-[84px]" />
        <div className="flex-1 space-y-3">
          <div className="h-8 w-3/4 max-w-md rounded-lg bg-paper-2 sm:h-11" />
          <div className="h-4 w-40 rounded bg-paper-2" />
        </div>
      </div>
      <div className="mt-8 flex gap-2">
        <div className="h-10 w-28 rounded-full bg-paper-2" />
        <div className="h-10 w-24 rounded-full bg-paper-2" />
      </div>
      <div className="mt-12 max-w-2xl space-y-8">
        <div className="h-8 w-48 rounded-lg bg-paper-2" />
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="space-y-2">
            <div className="h-5 w-2/3 rounded bg-paper-2" />
            <div className="h-4 w-full rounded bg-paper-2/70" />
          </div>
        ))}
      </div>
    </div>
  );
}
