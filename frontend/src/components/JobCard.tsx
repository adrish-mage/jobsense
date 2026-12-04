import { ArrowUpRight, MapPin, Wifi } from "lucide-react";
import { motion } from "framer-motion";
import type { JobSummary } from "../types/job";

interface JobCardProps {
  job: JobSummary;
  index: number;
  onSelect: (jobId: number) => void;
}

function getSkills(skills: string | null): string[] {
  return (skills ?? "")
    .split(/[,;|]/)
    .map((skill) => skill.trim())
    .filter(Boolean)
    .slice(0, 5);
}

function getPreview(description: string | null): string {
  const normalized = (description ?? "").replace(/\s+/g, " ").trim();
  if (!normalized) return "No description provided.";
  return normalized.length > 200 ? `${normalized.slice(0, 200).trimEnd()}…` : normalized;
}

export function JobCard({ job, index, onSelect }: JobCardProps) {
  const skills = getSkills(job.skills);

  return (
    <motion.button
      animate={{ opacity: 1, y: 0 }}
      aria-label={`View details for ${job.title ?? "job"} at ${job.company ?? "company"}`}
      className="group w-full rounded-2xl border border-line bg-white p-5 text-left shadow-card transition-all hover:-translate-y-0.5 hover:border-[#cbd9d3] hover:shadow-elevated focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:p-6"
      initial={{ opacity: 0, y: 10 }}
      onClick={() => onSelect(job.id)}
      transition={{ delay: Math.min(index * 0.045, 0.2), duration: 0.28 }}
      type="button"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="font-display text-[17px] font-bold leading-snug tracking-[-0.025em] text-ink transition-colors group-hover:text-accent sm:text-[19px]">
            {job.title || "Untitled role"}
          </h3>
          <p className="mt-1.5 text-sm font-medium text-[#52615b]">
            {job.company || "Company not specified"}
          </p>
        </div>
        <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-muted transition-all group-hover:border-accent group-hover:bg-accent group-hover:text-white">
          <ArrowUpRight aria-hidden="true" size={17} />
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-muted">
        {job.location && (
          <span className="inline-flex items-center gap-1.5">
            <MapPin aria-hidden="true" size={14} />
            {job.location}
          </span>
        )}
        {job.remote === true && (
          <span className="inline-flex items-center gap-1.5 font-medium text-accent">
            <Wifi aria-hidden="true" size={14} />
            Remote
          </span>
        )}
        {job.remote === false && (
          <span className="rounded-full bg-[#f1f3f1] px-2.5 py-1 text-xs font-medium text-[#66716d]">
            On-site
          </span>
        )}
      </div>

      <p className="mt-4 text-sm leading-6 text-[#68746f]">{getPreview(job.description)}</p>

      {skills.length > 0 && (
        <div aria-label="Skills" className="mt-4 flex flex-wrap gap-2">
          {skills.map((skill) => (
            <span
              className="rounded-md border border-[#e7ece8] bg-[#f8faf8] px-2.5 py-1 text-xs font-medium text-[#52615b]"
              key={skill}
            >
              {skill}
            </span>
          ))}
        </div>
      )}
    </motion.button>
  );
}
