const API_BASE = import.meta.env.VITE_API_URL || "";

export interface JobListing {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  type: string;
  posted: string;
  experience: string;
  skills: string[];
  url?: string;
}

export interface UploadResponse {
  status: string;
  files: string[];
}

export interface JobSearchResponse {
  status: string;
  keywords: string[];
  message: string;
}

export interface JobStatusResponse {
  status: string;
  keywords: string[];
  jobs: JobListing[];
  cached_at: string | null;
}

export interface PipelineStatusResponse {
  status: string;
  running: boolean;
  completed_at: string | null;
}

export async function uploadFiles(files: File[]): Promise<UploadResponse> {
  const form = new FormData();
  files.forEach((f) => form.append("files", f));
  const res = await fetch(`${API_BASE}/api/upload`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) throw new Error(`Upload failed: ${res.statusText}`);
  return res.json();
}

export async function searchJobs(keywords: string[]): Promise<JobSearchResponse> {
  const res = await fetch(`${API_BASE}/api/jobs/search`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ keywords }),
  });
  if (!res.ok) throw new Error(`Job search failed: ${res.statusText}`);
  return res.json();
}

export async function getJobStatus(): Promise<JobStatusResponse> {
  const res = await fetch(`${API_BASE}/api/jobs/status`);
  if (!res.ok) throw new Error(`Failed to get job status: ${res.statusText}`);
  return res.json();
}

export async function getPipelineStatus(): Promise<PipelineStatusResponse> {
  const res = await fetch(`${API_BASE}/api/pipeline-status`);
  if (!res.ok) throw new Error(`Failed to get pipeline status: ${res.statusText}`);
  return res.json();
}

export async function getFrontendData(): Promise<Record<string, unknown> | null> {
  const res = await fetch(`${API_BASE}/api/frontend-data`);
  if (!res.ok) return null;
  return res.json();
}

export async function healthCheck(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/health`);
    return res.ok;
  } catch {
    return false;
  }
}
