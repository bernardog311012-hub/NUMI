export default function DinheiroLoading() {
  return (
    <div aria-busy="true" className="animate-page-in">
      <div className="border-b border-outline-variant/50 bg-background/90">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-5 py-3.5 lg:px-8 lg:py-4">
          <div className="flex items-center gap-3">
            <div className="skeleton-shimmer h-11 w-11 rounded-full lg:hidden" />
            <div className="space-y-2">
              <div className="skeleton-shimmer h-5 w-36 rounded-full" />
              <div className="skeleton-shimmer h-3 w-48 rounded-full" />
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="skeleton-shimmer h-10 w-10 rounded-full" />
            <div className="skeleton-shimmer h-10 w-10 rounded-full" />
          </div>
        </div>
      </div>

      <main className="main-bottom-pad mx-auto w-full max-w-5xl space-y-5 px-5 pt-5 lg:px-8 lg:pt-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="skeleton-shimmer h-[196px] rounded-[24px] lg:col-span-6" />
          <div className="skeleton-shimmer h-[196px] rounded-[24px] lg:col-span-6" />
          <div className="skeleton-shimmer h-[142px] rounded-[24px] lg:col-span-6" />
          <div className="skeleton-shimmer h-[142px] rounded-[24px] lg:col-span-6" />
          <div className="skeleton-shimmer h-[260px] rounded-[24px] lg:col-span-12" />
        </div>
      </main>
    </div>
  );
}
