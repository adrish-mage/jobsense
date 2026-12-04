import { ArrowLeft, BriefcaseBusiness, CalendarDays, MapPin, Wifi } from "lucide-react";
import { motion } from "framer-motion";
import type { JobDetails as JobDetailsType } from "../types/job";
import { LoadingSkeleton } from "./LoadingSkeleton";

interface JobDetailsProps {
  job: JobDetailsType | null;
  loading: boolean;
  error: string | null;
  notFound: boolean;
  onBack: () => void;
  onRetry: () => void;
}

function formatPostedDate(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function parseSkills(skills: string | null): string[] {
  return (skills ?? "")
    .split(/[,;|]/)
    .map((skill) => skill.trim())
    .filter(Boolean);
}

export function JobDetails({
  job,
  loading,
  error,
  notFound,
  onBack,
  onRetry,
}: JobDetailsProps) {
  if (loading) {
    return (
      <div className="mx-auto max-w-4xl py-8">
        <button className="back-button" onClick={onBack} type="button">
          <ArrowLeft aria-hidden="true" size={16} />
          Back to results
        </button>
        <div className="mt-6">
          <LoadingSkeleton count={1} />
        </div>
      </div>
    );
  }

  if (error || notFound || !job) {
    return (
      <div className="mx-auto max-w-4xl py-8">
        <button className="back-button" onClick={onBack} type="button">
          <ArrowLeft aria-hidden="true" size={16} />
          Back to results
        </button>
        <section
          aria-live="polite"
          className="mt-6 rounded-2xl border border-line bg-white px-6 py-14 text-center"
          role="alert"
        >
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#f1f4f2] text-[#75817c]">
            <BriefcaseBusiness aria-hidden="true" size={22} />
          </span>
          <h1 className="mt-5 font-display text-xl font-bold text-ink">
            {notFound ? "This role isn’t available" : "Couldn’t load job details"}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
            {notFound
              ? "The role may have been removed from this demonstration dataset."
              : error || "Please try again, or return to your search results."}
          </p>
          {!notFound && (
            <button
              className="mt-5 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-dark"
              onClick={onRetry}
              type="button"
            >
              Try again
            </button>
          )}
        </section>
      </div>
    );
  }

  const skills = parseSkills(job.skills);
  const postedDate = formatPostedDate(job.posted_at);

  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-4xl py-8"
      initial={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.25 }}
    >
      <button className="back-button" onClick={onBack} type="button">
        <ArrowLeft aria-hidden="true" size={16} />
        Back to results
      </button>

      <article className="mt-6 overflow-hidden rounded-2xl border border-line bg-white shadow-card">
        <div className="border-b border-line px-6 py-7 sm:px-10 sm:py-9">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent">Job details</p>
          <h1 className="mt-3 max-w-3xl font-display text-[26px] font-extrabold leading-tight tracking-[-0.045em] text-ink sm:text-[34px]">
            {job.title || "Untitled role"}
          </h1>
          <p className="mt-2 text-base font-semibold text-[#52615b]">
            {job.company || "Company not specified"}
          </p>

          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-sm text-muted">
            {job.location && (
              <span className="inline-flex items-center gap-2">
                <MapPin aria-hidden="true" size={16} />
                {job.location}
              </span>
            )}
            {job.remote === true && (
              <span className="inline-flex items-center gap-2 font-medium text-accent">
                <Wifi aria-hidden="true" size={16} />
                Remote
              </span>
            )}
            {job.remote === false && (
              <span className="inline-flex items-center gap-2">
                <BriefcaseBusiness aria-hidden="true" size={16} />
                On-site
              </span>
            )}
            {postedDate && (
              <span className="inline-flex items-center gap-2">
                <CalendarDays aria-hidden="true" size={16} />
                Posted {postedDate}
              </span>
            )}
          </div>
        </div>

        <div className="px-6 py-7 sm:px-10 sm:py-9">
          {skills.length > 0 && (
            <section aria-labelledby="job-skills-heading">
              <h2
                className="text-xs font-bold uppercase tracking-[0.14em] text-[#66716d]"
                id="job-skills-heading"
              >
                Skills
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span
                    className="rounded-md border border-[#e5ebe7] bg-[#f7faf8] px-3 py-1.5 text-sm font-medium text-[#52615b]"
                    key={skill}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          )}

          <section aria-labelledby="job-description-heading" className="mt-8">
            <h2
              className="text-xs font-bold uppercase tracking-[0.14em] text-[#66716d]"
              id="job-description-heading"
            >
              About the role
            </h2>
            <p className="mt-4 whitespace-pre-line text-[15px] leading-7 text-[#52615b]">
              {job.description?.trim() || "No description provided."}
            </p>
          </section>
        </div>
      </article>
    </motion.div>
  );
}
