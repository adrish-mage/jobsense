import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Header } from "../components/Header";
import { SearchBar } from "../components/SearchBar";
import { Filters } from "../components/Filters";
import { JobCard } from "../components/JobCard";
import { JobDetails } from "../components/JobDetails";
import { LoadingSkeleton } from "../components/LoadingSkeleton";
import { EmptyState } from "../components/EmptyState";
import { getJobDetails, searchJobs } from "../api/jobs";
import type { JobDetails as JobDetailsType, SearchResponse } from "../types/job";

const PAGE_SIZE = 10;

const EXAMPLE_QUERIES = [
  "Python backend developer with PostgreSQL experience",
  "React frontend developer",
  "Machine learning engineer with Python",
  "Remote software engineering internship",
];

type SearchStatus = "idle" | "loading" | "success" | "error";

function getErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "message" in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) return message;
  }
  return "Please check your connection and try again.";
}

function isNotFound(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof error.response === "object" &&
    error.response !== null &&
    "status" in error.response &&
    error.response.status === 404
  );
}

export function Discover() {
  const [query, setQuery] = useState("");
  const [searchStatus, setSearchStatus] = useState<SearchStatus>("idle");
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchResult, setSearchResult] = useState<SearchResponse | null>(null);
  const [offset, setOffset] = useState(0);
  const [locationDraft, setLocationDraft] = useState("");
  const [appliedLocation, setAppliedLocation] = useState<string | null>(null);
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
  const [job, setJob] = useState<JobDetailsType | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [detailsNotFound, setDetailsNotFound] = useState(false);
  const searchController = useRef<AbortController | null>(null);
  const detailsController = useRef<AbortController | null>(null);

  const executeSearch = useCallback(
    async (
      nextQuery: string,
      nextOffset: number,
      filters: { remote: boolean | null; location: string | null },
    ) => {
      const normalizedQuery = nextQuery.trim();
      if (normalizedQuery.length < 2) {
        setSearchError("Enter at least 2 characters to search.");
        setSearchStatus("error");
        setSearchResult(null);
        return;
      }

      searchController.current?.abort();
      const controller = new AbortController();
      searchController.current = controller;
      setSearchStatus("loading");
      setSearchError(null);
      setOffset(nextOffset);

      try {
        const result = await searchJobs(
          {
            query: normalizedQuery,
            limit: PAGE_SIZE,
            offset: nextOffset,
            remote: filters.remote,
            location: filters.location,
          },
          controller.signal,
        );
        setSearchResult(result);
        setSearchStatus("success");
      } catch (error) {
        if (controller.signal.aborted) return;
        setSearchError(getErrorMessage(error));
        setSearchStatus("error");
      }
    },
    [],
  );

  const submitSearch = useCallback(
    (nextQuery: string) => {
      setQuery(nextQuery);
      setSelectedJobId(null);
      setJob(null);
      void executeSearch(nextQuery, 0, {
        remote: remoteOnly ? true : null,
        location: appliedLocation,
      });
    },
    [appliedLocation, executeSearch, remoteOnly],
  );

  useEffect(() => {
    if (selectedJobId === null) return;
    const controller = new AbortController();
    detailsController.current?.abort();
    detailsController.current = controller;
    setDetailsLoading(true);
    setDetailsError(null);
    setDetailsNotFound(false);
    setJob(null);

    getJobDetails(selectedJobId, controller.signal)
      .then((result) => {
        setJob(result);
        setDetailsLoading(false);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (isNotFound(error)) {
          setDetailsNotFound(true);
        } else {
          setDetailsError(getErrorMessage(error));
        }
        setDetailsLoading(false);
      });

    return () => controller.abort();
  }, [selectedJobId]);

  useEffect(
    () => () => {
      searchController.current?.abort();
      detailsController.current?.abort();
    },
    [],
  );

  function applyLocation(location: string) {
    const normalized = location.trim() || null;
    setAppliedLocation(normalized);
    if (searchResult || searchStatus !== "idle") {
      void executeSearch(query, 0, {
        remote: remoteOnly ? true : null,
        location: normalized,
      });
    }
  }

  function applyRemote(remote: boolean) {
    setRemoteOnly(remote);
    if (searchResult || searchStatus !== "idle") {
      void executeSearch(query, 0, {
        remote: remote ? true : null,
        location: appliedLocation,
      });
    }
  }

  function changePage(nextOffset: number) {
    void executeSearch(query, nextOffset, {
      remote: remoteOnly ? true : null,
      location: appliedLocation,
    });
  }

  function openJob(jobId: number) {
    setSelectedJobId(jobId);
  }

  function returnToResults() {
    detailsController.current?.abort();
    setSelectedJobId(null);
    setDetailsLoading(false);
    setDetailsError(null);
    setDetailsNotFound(false);
  }

  function retryDetails() {
    if (selectedJobId !== null) {
      const currentId = selectedJobId;
      setSelectedJobId(null);
      window.setTimeout(() => setSelectedJobId(currentId), 0);
    }
  }

  const isDetailsOpen = selectedJobId !== null;
  const resultEnd = Math.min(offset + (searchResult?.count ?? 0), searchResult?.total ?? 0);
  const resultStart = searchResult && searchResult.count > 0 ? offset + 1 : 0;
  const canGoBack = offset > 0;
  const canGoForward =
    searchResult !== null && offset + searchResult.count < searchResult.total;

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Header onDiscover={returnToResults} />
      <main className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
        {!isDetailsOpen && (
          <>
            <section className="mx-auto max-w-[860px] pb-10 pt-12 text-center sm:pb-12 sm:pt-[72px]">
              <h1 className="mx-auto max-w-[780px] font-display text-[38px] font-extrabold leading-[1.08] tracking-[-0.06em] text-ink sm:text-[54px]">
                Find work that fits
                <br className="hidden sm:block" /> the way you think.
              </h1>
              <p className="mx-auto mt-4 max-w-[570px] text-[15px] leading-7 text-muted sm:text-base">
                Search naturally. JobSense understands what matters to you and surfaces
                roles by meaning, not just matching keywords.
              </p>

              <div className="mt-8 text-left">
                <SearchBar
                  onChange={setQuery}
                  onSearch={submitSearch}
                  value={query}
                  disabled={searchStatus === "loading"}
                />
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-2 text-xs text-muted">
                <span className="mr-1 font-medium">Try</span>
                {EXAMPLE_QUERIES.map((example) => (
                  <button
                    className="rounded-full border border-[#e5e9e6] bg-white px-3 py-1.5 text-left transition-colors hover:border-accent/40 hover:bg-[#f1f7f4] hover:text-accent disabled:opacity-60"
                    disabled={searchStatus === "loading"}
                    key={example}
                    onClick={() => submitSearch(example)}
                    type="button"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </section>

            {searchStatus === "idle" ? (
              <div className="mx-auto max-w-4xl">
                <EmptyState kind="initial" />
              </div>
            ) : (
              <section aria-label="Job search results" className="mx-auto max-w-4xl">
                <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-accent">
                      Search results
                    </p>
                    <h2 className="mt-1.5 font-display text-xl font-bold tracking-[-0.035em] text-ink">
                      {searchResult
                        ? `${searchResult.total.toLocaleString()} candidates in this search pool`
                        : "Finding your next opportunity"}
                    </h2>
                    {searchResult && (
                      <p className="mt-1 text-sm text-muted">
                        Results {resultStart}–{resultEnd} for “{searchResult.query}”
                      </p>
                    )}
                  </div>
                  {searchStatus === "success" && (
                    <p className="text-xs text-muted">
                      Closest matches from a limited candidate pool
                    </p>
                  )}
                </div>

                <Filters
                  disabled={searchStatus === "loading"}
                  location={locationDraft}
                  onApplyLocation={applyLocation}
                  onLocationChange={setLocationDraft}
                  onRemoteChange={applyRemote}
                  remoteOnly={remoteOnly}
                />

                <div className="mt-5">
                  {searchStatus === "loading" ? (
                    <LoadingSkeleton />
                  ) : searchStatus === "error" ? (
                    <EmptyState
                      kind="error"
                      message={searchError ?? undefined}
                      onRetry={() =>
                        void executeSearch(query, offset, {
                          remote: remoteOnly ? true : null,
                          location: appliedLocation,
                        })
                      }
                    />
                  ) : searchResult && searchResult.results.length === 0 ? (
                    <EmptyState kind="empty" query={searchResult.query} />
                  ) : (
                    <div className="space-y-3.5">
                      {searchResult?.results.map((result, index) => (
                        <JobCard
                          index={index}
                          job={result}
                          key={result.id}
                          onSelect={openJob}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {searchStatus === "success" && searchResult && searchResult.total > 0 && (
                  <div className="mt-6 flex items-center justify-between border-t border-line pt-5">
                    <p className="text-xs leading-5 text-muted">
                      {resultStart}–{resultEnd} of {searchResult.total.toLocaleString()} candidates
                    </p>
                    <div className="flex gap-2">
                      <button
                        aria-label="Previous results"
                        className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-3 text-sm font-semibold text-ink transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
                        disabled={!canGoBack}
                        onClick={() => changePage(Math.max(0, offset - PAGE_SIZE))}
                        type="button"
                      >
                        <ArrowLeft aria-hidden="true" size={15} />
                        <span className="hidden sm:inline">Previous</span>
                      </button>
                      <button
                        aria-label="Next results"
                        className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-3 text-sm font-semibold text-ink transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
                        disabled={!canGoForward}
                        onClick={() => changePage(offset + PAGE_SIZE)}
                        type="button"
                      >
                        <span className="hidden sm:inline">Next</span>
                        <ArrowRight aria-hidden="true" size={15} />
                      </button>
                    </div>
                  </div>
                )}
              </section>
            )}
          </>
        )}

        {isDetailsOpen && (
          <JobDetails
            error={detailsError}
            job={job}
            loading={detailsLoading}
            notFound={detailsNotFound}
            onBack={returnToResults}
            onRetry={retryDetails}
          />
        )}

        <aside
          className="mx-auto mt-12 max-w-4xl border-t border-line pt-5 text-center text-xs leading-5 text-[#84908b]"
          id="about"
        >
          JobSense is a demonstration using a sample of historical LinkedIn postings from
          March–April 2024. Listing dates may be historical; roles are not live listings.
        </aside>
      </main>
    </div>
  );
}
