export default function PerfilLoading() {
  return (
    <div aria-busy="true" aria-label="Carregando perfil" className="min-h-dvh bg-background">
      <div className="border-b border-outline-variant/50 bg-background/90">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="skeleton-shimmer h-10 w-10 rounded-full" />
            <div className="skeleton-shimmer h-5 w-20 rounded-full" />
          </div>
          <div className="skeleton-shimmer h-6 w-16 rounded-full" />
        </div>
      </div>
      <main className="mx-auto w-full max-w-2xl space-y-6 px-5 py-5">
        <div className="skeleton-shimmer h-28 rounded-[24px]" />
        <div className="grid grid-cols-3 gap-3">
          <div className="skeleton-shimmer h-24 rounded-[24px]" />
          <div className="skeleton-shimmer h-24 rounded-[24px]" />
          <div className="skeleton-shimmer h-24 rounded-[24px]" />
        </div>
        <div className="skeleton-shimmer h-52 rounded-[24px]" />
      </main>
    </div>
  );
}
