import {
  API_BASE_URL,
  API_ENDPOINTS,
  USING_MOCK_DATA,
} from "./config";
import {
  mockDashboardHighlights,
  mockMemory,
  mockMetrics,
  mockRepositories,
  mockReviews,
} from "./mock-data";
import type {
  MemoryHighlight,
  MemorySnapshot,
  Metrics,
  Repository,
  Review,
} from "./types";

export interface CodeReviewFinding {
  location: string;
  severity: string;
  message: string;
  rule: string;
}

export interface CodeReviewResponse {
  status: string;
  model: string;
  memory_used: boolean;
  memory_count: number;
  review: {
    summary: string;
    severity: string;
    findings: CodeReviewFinding[];
  };
}

async function apiGet<T>(path: string, fallback: T): Promise<T> {
  if (USING_MOCK_DATA) return fallback;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Backend request failed (${response.status}). Check the API service.`);
  }
  return response.json() as Promise<T>;
}

async function apiPost<T>(path: string, body: unknown): Promise<T> {
  if (USING_MOCK_DATA) {
    throw new Error("This action requires the live backend. Configure NEXT_PUBLIC_CODEMIND_API_URL.");
  }
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || `Backend request failed (${response.status}).`);
  }
  return data as T;
}

export const getMetrics = () =>
  apiGet<Metrics>(API_ENDPOINTS.metrics, mockMetrics);

export const getRepositories = () =>
  apiGet<Repository[]>(API_ENDPOINTS.repositories, mockRepositories);

export const getReviews = () =>
  apiGet<Review[]>(API_ENDPOINTS.reviews, mockReviews);

export const getMemory = () =>
  apiGet<MemorySnapshot>(API_ENDPOINTS.memory, mockMemory);

export const getMemoryHighlights = () =>
  apiGet<MemoryHighlight[]>(API_ENDPOINTS.memoryHighlights, mockDashboardHighlights);

export const getDashboardHighlights = getMemoryHighlights;

export const submitCodeReview = (
  code: string,
  language: string,
  repository: string,
) =>
  apiPost<CodeReviewResponse>(API_ENDPOINTS.reviewCode, {
    code,
    language,
    repository,
  });

export const approveConvention = (
  convention: string,
  language: string,
  repository: string,
) =>
  apiPost<{ status: string; saved: boolean; message: string }>(
    API_ENDPOINTS.approveConvention,
    { convention, language, repository },
  );

export const rejectRecommendation = (
  recommendation: string,
  language: string,
  repository: string,
) =>
  apiPost<{ status: string; saved: boolean; message: string }>(
    API_ENDPOINTS.rejectRecommendation,
    { recommendation, language, repository },
  );
