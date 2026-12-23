export function PageContentFallback() {
  return (
    <main
      aria-busy="true"
      className="main-bottom-pad mx-auto w-full max-w-5xl space-y-5 px-5 pt-5 lg:px-8 lg:pt-6"
    >
      <div className="rounded-[24px] border border-outline-variant/60 bg-surface-card p-5">
        <p role="status" className="text-[13px] font-medium text-deep-purple-muted">
          Carregando conteúdo…
        </p>
      </div>
    </main>
  );
}
