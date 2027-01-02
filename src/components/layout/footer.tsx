import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-outline-variant/60 bg-surface-card">
      <div className="mx-auto max-w-5xl px-5 py-8 lg:px-8 lg:py-10">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 border-b border-outline-variant/40 pb-8 lg:pb-0">
          <Link href="/" className="flex items-center gap-2">
            <span className="font-display text-[20px] font-bold tracking-tight text-deep-purple">NUMI</span>
          </Link>
          <p className="text-[13px] text-deep-purple-muted">Aprenda. Organize. Evolua.</p>
        </div>

        <nav aria-label="Links institucionais" className="mt-6 lg:mt-0 flex flex-wrap justify-center lg:justify-end gap-1 sm:gap-2 md:gap-4 text-[12px] sm:text-[13px]">
          <Link
            href="/politica-de-reembolso"
            prefetch={true}
            className="text-deep-purple font-semibold hover:underline"
          >
            Política de Reembolso
          </Link>
        </nav>

        <p className="mt-8 lg:mt-6 flex flex-wrap items-center justify-center gap-2 text-[11px] text-deep-purple-muted/70 leading-snug">
          © <span>2027</span> NUMI. Operado por Daiane Vicente Goessling, CPF 005.298.510-59.
        </p>
      </div>
    </footer>
  );
}
