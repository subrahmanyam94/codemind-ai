import { API_BASE_URL, API_ENDPOINTS, USING_MOCK_DATA } from "./config";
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

function authHeaders(accessToken: string): Record<string, string> {
  if (!accessToken) throw new Error("Your session has expired. Sign in again.");
  return {
    Accept: "application/json",
    Authorization: `Bearer ${accessToken}`,
  };
}

export async function apiGet<T>(
  path: string,
  fallback: T,
  accessToken: string,
): Promise<T> {
  if (USING_MOCK_DATA) return fallback;
  if (!API_BASE_URL) {
    throw new Error("Configure NEXT_PUBLIC_CODEMIND_API_URL to connect the CodeMind API.");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: authHeaders(accessToken),
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || `Backend request failed (${response.status}).`);
  }
  return data as T;
}

export async function apiPost<T>(
  path: string,
  body: unknown,
  accessToken: string,
): Promise<T> {
  if (USING_MOCK_DATA) {
    throw new Error("This action requires the live backend. Disable mock mode and configure the API URL.");
  }
  if (!API_BASE_URL) {
    throw new Error("Configure NEXT_PUBLIC_CODEMIND_API_URL to connect the CodeMind API.");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: {
      ...authHeaders(accessToken),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || `Backend request failed (${response.status}).`);
  }
  return data as T;
}

export const getMetrics = (token: string) =>
  apiGet<Metrics>(API_ENDPOINTS.metrics, mockMetrics, token);

export const getRepositories = (token: string) =>
  apiGet<Repository[]>(API_ENDPOINTS.repositories, mockRepositories, token);

export const getReviews = (token: string) =>
  apiGet<Review[]>(API_ENDPOINTS.reviews, mockReviews, token);

export const getMemory = (token: string) =>
  apiGet<MemorySnapshot>(API_ENDPOINTS.memory, mockMemory, token);

export const getMemoryHighlights = (token: string) =>
  apiGet<MemoryHighlight[]>(
    API_ENDPOINTS.memoryHighlights,
    mockDashboardHighlights,
    token,
  );
