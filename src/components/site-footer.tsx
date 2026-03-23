import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-rule">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8">
        <div className="max-w-xl">
          <BrandLogo size="sm" />
          <p className="measure mt-4 text-sm leading-7 text-copy">
            A calm workspace for shaping a resume and cover letter around a
            real job brief.
          </p>
        </div>

        <div className="flex flex-col gap-3 text-sm text-copy lg:items-end">
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:text-foreground">
              Product
            </Link>
            <Link href="/workspace" className="hover:text-foreground">
              Workspace
            </Link>
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted">
            Made by ISA
          </p>
        </div>
      </div>
    </footer>
  );
}
