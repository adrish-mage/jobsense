import { BriefcaseBusiness, RefreshCw, SearchX } from "lucide-react";

interface EmptyStateProps {
  kind: "initial" | "empty" | "error";
  query?: string;
  message?: string;
  onRetry?: () => void;
}

export function EmptyState({ kind, query, message, onRetry }: EmptyStateProps) {
  if (kind === "initial") {
    return (
      <section className="rounded-2xl border border-dashed border-[#dce4df] bg-white/70 px-6 py-12 text-center sm:py-16">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#eaf4f0] text-accent">
          <BriefcaseBusiness aria-hidden="true" size={22} />
        </span>
        <h2 className="mt-5 font-display text-xl font-bold tracking-[-0.03em] text-ink">
          Your next role starts with a thought
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
          Describe the work, skills, or environment you have in mind. We’ll find roles that
          match the meaning of your search.
        </p>
      </section>
    );
  }

  const isError = kind === "error";
  return (
    <section
      aria-live="polite"
      className="rounded-2xl border border-line bg-white px-6 py-12 text-center sm:py-16"
      role={isError ? "alert" : "status"}
    >
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#f1f4f2] text-[#75817c]">
        <SearchX aria-hidden="true" size={22} />
      </span>
      <h2 className="mt-5 font-display text-xl font-bold tracking-[-0.03em] text-ink">
        {isError ? "We couldn’t reach JobSense" : "No close matches this time"}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
        {isError
          ? message || "Please check your connection and try the search again."
          : `We didn’t find roles for “${query ?? ""}”. Try a broader description or remove a filter.`}
      </p>
      {isError && onRetry && (
        <button
          className="mt-5 inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-accent hover:text-accent"
          onClick={onRetry}
          type="button"
        >
          <RefreshCw aria-hidden="true" size={15} />
          Try again
        </button>
      )}
    </section>
  );
}
