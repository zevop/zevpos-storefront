/*
 * The shape of each page while it loads, so nothing jumps when it arrives.
 * Each mirrors the real layout: the same widths, gaps and breakpoints.
 */

export function Bone({ className = '', width }: { className?: string; /** In quarter-rems, like Tailwind's w-*. */ width?: number }) {
  return (
    <div
      aria-hidden="true"
      className={`skeleton rounded-lg ${className}`}
      style={width ? { width: `${width / 4}rem` } : undefined}
    />
  );
}

/** Announced once to screen readers; the bones themselves are hidden. */
function Busy({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div aria-busy="true" className={className}>
      <span className="sr-only" role="status">
        Loading
      </span>
      {children}
    </div>
  );
}

/** One product, as ProductCard lays it out: text beside the picture on a phone, under it wider. */
export function ProductBone() {
  return (
    <div className="flex gap-4 py-4 sm:flex-col sm:gap-0 sm:py-0">
      <div className="min-w-0 flex-1 space-y-2.5 sm:order-2 sm:mt-3">
        <Bone className="h-[18px] w-4/5" />
        <Bone className="h-3.5 w-full" />
        <Bone className="h-3.5 w-2/3 sm:hidden" />
        <Bone className="mt-3! h-[18px] w-20" />
      </div>
      <Bone className="size-28 shrink-0 rounded-2xl sm:order-1 sm:aspect-[4/3] sm:h-auto sm:w-full" />
    </div>
  );
}

export function ProductGridBone({ count = 6 }: { count?: number }) {
  return (
    <div className="mt-2 divide-y divide-rule sm:mt-5 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:gap-y-9 sm:divide-y-0 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <ProductBone key={i} />
      ))}
    </div>
  );
}

/** A branch's store: cover, name, chips, the category strip and a page of products. */
export function StoreSkeleton() {
  return (
    <Busy className="page lg:pt-6">
      <Bone className="bleed h-[calc(8.5rem+var(--safe-top))] rounded-none! sm:h-44 lg:mx-0! lg:h-52 lg:rounded-3xl! lg:px-0!" />
      <div className="relative -mt-10 flex flex-col gap-4 sm:-mt-12 lg:-mt-14 lg:flex-row lg:items-start lg:gap-6 lg:px-8">
        <div className="size-[84px] rounded-[calc(22%*var(--roundness,1))] bg-paper ring-4 ring-paper lg:size-[112px]">
          <Bone className="size-full rounded-[inherit]" />
        </div>
        <div className="space-y-2.5 lg:pt-[4.5rem]">
          <Bone className="h-8 w-64 max-w-[80vw] sm:h-10 sm:w-80" />
          <Bone className="h-4 w-36" />
        </div>
      </div>
      <div className="mt-4 flex gap-2 lg:pl-[calc(2rem+112px+1.5rem)]">
        <Bone className="h-9 w-40 rounded-full" />
        <Bone className="h-9 w-36 rounded-full" />
        <Bone className="h-9 w-28 rounded-full" />
      </div>
      <div className="bleed mt-6 flex gap-6 border-b border-rule pb-3.5 pt-3 lg:mx-0! lg:px-0! lg:mt-8">
        {[24, 32, 28, 20, 26].map((w, i) => (
          <Bone key={i} className="h-4 shrink-0" width={w} />
        ))}
      </div>
      <div className="pt-8 sm:pt-12">
        <Bone className="h-7 w-48" />
        <ProductGridBone />
      </div>
    </Busy>
  );
}

/** An item's page: the picture, then its name, price and choices. */
export function ItemSkeleton() {
  return (
    <Busy className="page lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14 lg:pt-10 xl:gap-20">
      <Bone className="bleed-flush aspect-[4/3] rounded-none! sm:mx-0! sm:aspect-square sm:rounded-3xl!" />
      <div className="space-y-3 pt-5 lg:pt-0">
        <Bone className="h-3.5 w-24" />
        <Bone className="h-8 w-4/5 sm:h-10" />
        <Bone className="h-6 w-28" />
        <Bone className="h-4 w-full" />
        <Bone className="h-4 w-3/4" />
        <div className="space-y-3 pt-6">
          <Bone className="h-5 w-32" />
          {Array.from({ length: 3 }, (_, i) => (
            <Bone key={i} className="h-14 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    </Busy>
  );
}

/** A page under the phone's app bar: its title's place, then rows. */
function AppBarBone() {
  return (
    <div className="pt-[var(--safe-top)] lg:hidden">
      <div className="page flex h-14 items-center">
        <Bone className="h-5 w-36" />
      </div>
    </div>
  );
}

export function ListSkeleton({ rows = 4, width = 'max-w-xl!' }: { rows?: number; width?: string }) {
  return (
    <Busy>
      <AppBarBone />
      <div className={`page ${width} space-y-3 pt-3 lg:pt-12`}>
        <Bone className="mb-6! hidden h-9 w-56 lg:block" />
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-4 rounded-2xl border border-rule bg-card p-4">
            <div className="flex-1 space-y-2.5">
              <Bone className="h-4 w-1/2" />
              <Bone className="h-3.5 w-1/3" />
            </div>
            <Bone className="h-6 w-20 rounded-full" />
          </div>
        ))}
      </div>
    </Busy>
  );
}

/** The basket: its lines, then pickup and the customer's details. */
export function BasketSkeleton() {
  return (
    <Busy>
      <AppBarBone />
      <div className="page max-w-5xl! pt-3 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-10 lg:pt-10">
        <div className="space-y-3">
          <Bone className="mb-6! hidden h-10 w-56 lg:block" />
          {Array.from({ length: 2 }, (_, i) => (
            <div key={i} className="flex gap-4 rounded-3xl border border-rule bg-card p-4">
              <Bone className="size-16 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2.5">
                <Bone className="h-4 w-3/5" />
                <Bone className="h-3.5 w-2/5" />
                <div className="flex items-center justify-between pt-1">
                  <Bone className="h-5 w-20" />
                  <Bone className="h-10 w-28 rounded-xl" />
                </div>
              </div>
            </div>
          ))}
          <Bone className="mt-8! h-6 w-24" />
          <div className="grid grid-cols-2 gap-3">
            <Bone className="h-20 rounded-2xl" />
            <Bone className="h-20 rounded-2xl" />
          </div>
        </div>
        <Bone className="mt-8 h-64 rounded-3xl lg:mt-0" />
      </div>
    </Busy>
  );
}

/** An order being followed: its number, the steps and the receipt. */
export function OrderSkeleton() {
  return (
    <Busy>
      <AppBarBone />
      <div className="page max-w-xl! space-y-6 pt-4 lg:pt-12">
        <div className="rounded-3xl border border-rule bg-card p-5">
          <Bone className="h-3.5 w-24" />
          <Bone className="mt-3 h-8 w-44" />
          <div className="mt-6 grid grid-cols-3 gap-3">
            {Array.from({ length: 3 }, (_, i) => (
              <Bone key={i} className="h-1.5 rounded-full" />
            ))}
          </div>
          <Bone className="mt-4 h-4 w-3/4" />
        </div>
        <div className="space-y-3 rounded-3xl border border-rule bg-card p-5">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="flex justify-between">
              <Bone className="h-4 w-1/2" />
              <Bone className="h-4 w-16" />
            </div>
          ))}
        </div>
      </div>
    </Busy>
  );
}

/** Opening hours and directions. */
export function VisitSkeleton() {
  return (
    <Busy>
      <AppBarBone />
      <div className="page max-w-xl! space-y-4 pt-3 lg:pt-12">
        <Bone className="mb-6! hidden h-9 w-40 lg:block" />
        <Bone className="h-24 rounded-3xl" />
        <div className="space-y-3 rounded-3xl border border-rule bg-card p-5">
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} className="flex justify-between">
              <Bone className="h-4 w-24" />
              <Bone className="h-4 w-28" />
            </div>
          ))}
        </div>
      </div>
    </Busy>
  );
}

/** Search: the box, and the sections to jump to. */
export function SearchSkeleton() {
  return (
    <Busy>
      <AppBarBone />
      <div className="page max-w-3xl! pt-2 lg:pt-10">
        <Bone className="h-13 rounded-2xl" />
        <Bone className="mt-8 h-3.5 w-20" />
        <div className="mt-3 flex flex-wrap gap-2">
          {[28, 36, 24, 32, 30].map((w, i) => (
            <Bone key={i} className="h-10 rounded-full" width={w} />
          ))}
        </div>
      </div>
    </Busy>
  );
}

/** The front door with several branches: the brand's side, and the branch cards. */
export function BranchesSkeleton() {
  return (
    <Busy className="lg:grid lg:min-h-dvh lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="bg-[linear-gradient(160deg,var(--brand-deep),color-mix(in_srgb,var(--brand-deep)_72%,var(--brand)))] lg:sticky lg:top-0 lg:h-dvh">
        <div className="page pb-9 pt-[calc(var(--safe-top)+2rem)] lg:flex lg:h-full lg:max-w-none! lg:flex-col lg:px-14! lg:pb-14 lg:pt-12">
          <div className="size-14 rounded-[calc(22%*var(--roundness,1))] bg-white/15" />
          <div className="mt-10 space-y-3 lg:mt-auto">
            <div className="h-3.5 w-40 rounded bg-white/15" />
            <div className="h-10 w-4/5 rounded-lg bg-white/15 lg:h-14" />
            <div className="h-10 w-3/5 rounded-lg bg-white/15 lg:h-14" />
            <div className="h-4 w-3/4 rounded bg-white/10" />
          </div>
        </div>
      </div>
      <div className="page w-full space-y-3 pt-6 lg:max-w-3xl! lg:px-12! lg:pt-14 xl:px-16!">
        <Bone className="mb-6! h-12 rounded-full" />
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="flex items-center gap-4 rounded-2xl border border-rule bg-card p-4 sm:p-5">
            <Bone className="size-11 shrink-0 self-start rounded-full sm:size-12" />
            <div className="flex-1 space-y-2.5">
              <Bone className="h-[18px] w-2/5" />
              <Bone className="h-3.5 w-3/4" />
              <Bone className="h-3.5 w-1/3" />
            </div>
          </div>
        ))}
      </div>
    </Busy>
  );
}
