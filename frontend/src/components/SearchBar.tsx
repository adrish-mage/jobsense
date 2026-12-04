import { ArrowRight, Search } from "lucide-react";
import type { FormEvent } from "react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSearch: (query: string) => void;
  disabled?: boolean;
}

export function SearchBar({
  value,
  onChange,
  onSearch,
  disabled = false,
}: SearchBarProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(value);
  }

  return (
    <form
      className="search-shell flex flex-col gap-2 rounded-2xl border border-[#dfe5e1] bg-white p-2 shadow-[0_8px_28px_rgba(27,52,44,0.07)] transition-shadow focus-within:border-accent/50 focus-within:shadow-[0_10px_34px_rgba(20,122,104,0.13)] sm:flex-row sm:items-center"
      onSubmit={handleSubmit}
      role="search"
    >
      <label className="sr-only" htmlFor="job-query">
        Describe the job you are looking for
      </label>
      <div className="flex min-w-0 flex-1 items-center gap-3 px-3 sm:px-4">
        <Search aria-hidden="true" className="shrink-0 text-accent" size={20} />
        <input
          autoComplete="off"
          className="h-[50px] w-full min-w-0 border-0 bg-transparent text-[15px] text-ink outline-none placeholder:text-[#97a19d] focus:ring-0 sm:text-base"
          id="job-query"
          maxLength={500}
          minLength={2}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Try “backend engineer who loves data”"
          required
          type="search"
          value={value}
        />
      </div>
      <button
        className="inline-flex h-[50px] shrink-0 items-center justify-center gap-2 rounded-xl bg-accent px-6 text-sm font-semibold text-white transition-all hover:bg-accent-dark active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 sm:min-w-[140px]"
        disabled={disabled}
        type="submit"
      >
        Find roles
        <ArrowRight aria-hidden="true" size={16} />
      </button>
    </form>
  );
}
