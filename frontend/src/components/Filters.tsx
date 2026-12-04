import { MapPin, SlidersHorizontal } from "lucide-react";
import type { FormEvent } from "react";

interface FiltersProps {
  location: string;
  remoteOnly: boolean;
  onLocationChange: (location: string) => void;
  onApplyLocation: (location: string) => void;
  onRemoteChange: (remote: boolean) => void;
  disabled?: boolean;
}

export function Filters({
  location,
  remoteOnly,
  onLocationChange,
  onApplyLocation,
  onRemoteChange,
  disabled = false,
}: FiltersProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onApplyLocation(location);
  }

  return (
    <div className="flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted">
        <SlidersHorizontal aria-hidden="true" size={14} />
        Refine search
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <form className="flex items-center gap-2" onSubmit={handleSubmit}>
          <label className="sr-only" htmlFor="location-filter">
            Filter by location
          </label>
          <div className="flex h-10 min-w-0 items-center gap-2 rounded-lg border border-line bg-white px-3 transition-colors focus-within:border-accent/50">
            <MapPin aria-hidden="true" className="shrink-0 text-muted" size={15} />
            <input
              className="w-full min-w-0 border-0 bg-transparent p-0 text-sm text-ink outline-none placeholder:text-[#9aa39f] focus:ring-0 sm:w-40"
              id="location-filter"
              onChange={(event) => onLocationChange(event.target.value)}
              placeholder="Any location"
              value={location}
            />
          </div>
          <button
            className="h-10 rounded-lg border border-line bg-white px-3 text-sm font-semibold text-ink transition-colors hover:border-accent/50 hover:text-accent disabled:opacity-50"
            disabled={disabled}
            type="submit"
          >
            Apply
          </button>
        </form>
        <span aria-hidden="true" className="hidden h-6 w-px bg-line sm:block" />
        <label className="inline-flex cursor-pointer items-center justify-between gap-3 text-sm font-medium text-ink">
          <span>Remote only</span>
          <input
            checked={remoteOnly}
            className="peer sr-only"
            disabled={disabled}
            onChange={(event) => onRemoteChange(event.target.checked)}
            type="checkbox"
          />
          <span
            aria-hidden="true"
            className="relative h-[22px] w-10 rounded-full bg-[#dce2de] transition-colors after:absolute after:left-[3px] after:top-[3px] after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:bg-accent peer-checked:after:translate-x-[18px] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"
          />
        </label>
      </div>
    </div>
  );
}
