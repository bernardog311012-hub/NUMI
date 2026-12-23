import Link from "next/link";
import { NumiMascot } from "@/components/brand/numi-mascot";

export function DesktopSidebarBrand() {
  return (
    <Link
      href="/"
      className="mb-8 flex items-center gap-3 px-2 transition-transform duration-150 hover:scale-[1.01] active:scale-[0.98]"
    >
      <NumiMascot badge size="md" />
      <div className="min-w-0">
        <div className="font-display text-[22px] font-bold tracking-tight text-deep-purple leading-none">
          NUMI
        </div>
        <div className="mt-1 text-[11px] font-medium text-deep-purple-muted">
          Aprenda. Organize. Evolua.
        </div>
      </div>
    </Link>
  );
}
