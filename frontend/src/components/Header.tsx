import { ArrowUpRight, Search } from "lucide-react";

interface HeaderProps {
  onDiscover: () => void;
}

export function Header({ onDiscover }: HeaderProps) {
  return (
    <header className="border-b border-line/80 bg-canvas">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <button
          aria-label="JobSense home"
          className="group inline-flex items-center gap-2.5"
          onClick={onDiscover}
          type="button"
        >
          <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-accent text-white transition-colors group-hover:bg-accent-dark">
            <Search aria-hidden="true" size={17} strokeWidth={2.4} />
          </span>
          <span className="font-display text-[18px] font-extrabold tracking-[-0.06em] text-ink">
            JobSense
          </span>
        </button>

        <nav aria-label="Main navigation" className="flex items-center gap-7">
          <button
            className="text-sm font-semibold text-ink transition-colors hover:text-accent"
            onClick={onDiscover}
            type="button"
          >
            Discover
          </button>
          <a
            className="group inline-flex items-center gap-1 text-sm font-medium text-muted transition-colors hover:text-ink"
            href="#about"
          >
            About
            <ArrowUpRight
              aria-hidden="true"
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              size={14}
            />
          </a>
        </nav>
      </div>
    </header>
  );
}
