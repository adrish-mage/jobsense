import { apiClient } from "./client";
import type { JobDetails, SearchRequest, SearchResponse } from "../types/job";

export async function searchJobs(
  request: SearchRequest,
  signal?: AbortSignal,
): Promise<SearchResponse> {
  const { data } = await apiClient.post<SearchResponse>(
    "/api/search",
    request,
    { signal },
  );
  return data;
}

export async function getJobDetails(
  jobId: number,
  signal?: AbortSignal,
): Promise<JobDetails> {
  const { data } = await apiClient.get<JobDetails>(`/api/jobs/${jobId}`, {
    signal,
  });
  return data;
}
