import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";

type SiteHeaderProps = {
  current: "home" | "workspace";
};

const links = [
  { label: "Product", href: "/" },
  { label: "Workspace", href: "/workspace" },
];

export function SiteHeader({ current }: SiteHeaderProps) {
  return (
    <header className="border-b border-rule">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <Link href="/" className="min-w-0">
          <BrandLogo size="sm" />
        </Link>

        <div className="flex flex-wrap items-center gap-3 lg:justify-end">
          <nav className="flex items-center gap-2 sm:gap-3">
            {links.map((link) => {
              const active =
                current === "home"
                  ? link.href === "/"
                  : link.href === "/workspace";

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-full px-4 py-2 text-sm ${
                    active
                      ? "bg-brand-soft text-foreground"
                      : "text-copy hover:text-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
