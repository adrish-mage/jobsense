export interface JobSummary {
  id: number;
  title: string | null;
  company: string | null;
  location: string | null;
  description: string | null;
  skills: string | null;
  remote: boolean | null;
  rrf_score: number;
}

export interface JobDetails extends Omit<JobSummary, "rrf_score"> {
  source_job_id: number | null;
  posted_at: string | null;
}

export interface SearchRequest {
  query: string;
  limit: number;
  offset: number;
  remote: boolean | null;
  location: string | null;
}

export interface SearchResponse {
  query: string;
  total: number;
  count: number;
  limit: number;
  offset: number;
  results: JobSummary[];
}
