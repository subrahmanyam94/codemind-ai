"use client";

import { API_BASE_URL } from "@/lib/config";
import {
  apiPost,
  type CodeReviewResponse,
} from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/config";
import { createClient } from "@/lib/supabase/client";

async function getAccessToken() {
  const supabase = createClient();
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session?.access_token) {
    throw new Error("Your session has expired. Sign in again.");
  }
  return data.session.access_token;
}

export async function authenticatedFetch(
  path: string,
  init: RequestInit = {},
) {
  if (!API_BASE_URL) {
    throw new Error("Configure NEXT_PUBLIC_CODEMIND_API_URL to connect the CodeMind API.");
  }
  const token = await getAccessToken();
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  headers.set("Accept", "application/json");
  return fetch(`${API_BASE_URL}${path}`, { ...init, headers });
}

export async function submitCodeReview(
  code: string,
  language: string,
  repository: string,
) {
  return apiPost<CodeReviewResponse>(
    API_ENDPOINTS.reviewCode,
    { code, language, repository },
    await getAccessToken(),
  );
}

export async function approveConvention(
  convention: string,
  language: string,
  repository: string,
) {
  return apiPost<{ status: string; saved: boolean; message: string }>(
    API_ENDPOINTS.approveConvention,
    { convention, language, repository },
    await getAccessToken(),
  );
}

export async function rejectRecommendation(
  recommendation: string,
  language: string,
  repository: string,
) {
  return apiPost<{ status: string; saved: boolean; message: string }>(
    API_ENDPOINTS.rejectRecommendation,
    { recommendation, language, repository },
    await getAccessToken(),
  );
}
